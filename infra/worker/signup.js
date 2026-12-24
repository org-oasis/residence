/**
 * Sign-up for AI agents, without a person, a name or a payment: the anonymous
 * flow of https://workos.com/auth-md. It gives an agent its own saved tasks on
 * the A2A agent (a2a-tasks.js) and nothing else.
 *
 * An agent signs up once and gets an `identity_assertion`, trades it for access
 * tokens of one hour, and gives either back when it is done. Both are signed
 * with one key. The database is asked every time, so that giving one back works
 * at once.
 */
import { SignJWT, errors, jwtVerify } from "jose";
import { AGENTS_URL, SITE_URL } from "../../src/lib/site-url.ts";
import { addSignUp, countUse, endSignUp, isSignedUp, revokeToken } from "./store.js";

export const PATHS = { identity: "/agent/identity", token: "/oauth2/token", revoke: "/oauth2/revoke" };
export const JWT_BEARER = "urn:ietf:params:oauth:grant-type:jwt-bearer";
export const SCOPES = ["tasks:read", "tasks:write"];

const HOUR_MS = 60 * 60 * 1000;
export const DAY_MS = 24 * HOUR_MS;
/** The daily cleanup can come a day later, so nothing stays longer than 30 days. */
export const SIGN_UP_DAYS = 29;
export const LIMITS = {
  signUpsAnHour: 50,
  tokensADay: { each: 50, total: 1000 },
  savesADay: { each: 100, total: 500 },
  listsADay: { each: 200, total: 2000 },
};
/** The window of both rate limiters in infra/wrangler.toml. */
export const BURST_SECONDS = 60;

const ALGORITHM = "HS256";
/** 32 random bytes in base64. */
const MIN_KEY_LENGTH = 43;
const KINDS = {
  assertion: { typ: "identity-assertion+jwt", audience: `${AGENTS_URL}${PATHS.token}` },
  access: { typ: "at+jwt", audience: AGENTS_URL },
};
/** The main domain announces the sign-up too (signup-docs.js). */
const RESOURCES = [AGENTS_URL, `${AGENTS_URL}/`, `${AGENTS_URL}/a2a`, SITE_URL, `${SITE_URL}/`];

const NO_STORE = { "Cache-Control": "no-store", Pragma: "no-cache" };
const refuse = (status, error, description, headers) =>
  Response.json({ error, error_description: description }, { status, headers: { ...NO_STORE, ...headers } });
const slowDown = (seconds) =>
  refuse(429, "rate_limited", `Too many requests. Try again in ${seconds} seconds.`, { "Retry-After": String(seconds) });

/** What the sign-up needs from Cloudflare. A Worker deployed without it says so instead of half working. */
function servicesOf(env) {
  const { DB, AGENT_SIGNING_KEY, SIGN_UP_LIMITER, AGENT_LIMITER } = env ?? {};
  if (!DB || !SIGN_UP_LIMITER || !AGENT_LIMITER) throw new Error("The database or a rate limiter is missing");
  if (!(AGENT_SIGNING_KEY?.length >= MIN_KEY_LENGTH)) throw new Error("AGENT_SIGNING_KEY is missing or too short");
  return { db: DB, key: new TextEncoder().encode(AGENT_SIGNING_KEY), SIGN_UP_LIMITER, AGENT_LIMITER };
}

/** One IPv6 customer has a whole block of addresses, so the block counts as one. */
export function networkOf(address) {
  if (!address.includes(":")) return address;
  const groups = address.split("::")[0].split(":");
  return [0, 1, 2].map((index) => groups[index] || "0").join(":");
}

/** Cloudflare keeps this count itself, for a minute. The address is not stored. */
async function isBurst(limiter, request) {
  const { success } = await limiter.limit({ key: networkOf(request.headers.get("CF-Connecting-IP") ?? "unknown") });
  return !success;
}

const sign = (kind, key, { id, signUp, expiresAt, claims = {} }) =>
  new SignJWT(claims)
    .setProtectedHeader({ alg: ALGORITHM, typ: KINDS[kind].typ })
    .setIssuer(AGENTS_URL)
    .setAudience(KINDS[kind].audience)
    .setSubject(signUp)
    .setJti(id)
    .setIssuedAt()
    .setExpirationTime(new Date(expiresAt))
    .sign(key);

/** The claims of a token we signed for this purpose and that has not expired, or null. */
async function read(kind, token, key) {
  try {
    const { payload } = await jwtVerify(token, key, {
      algorithms: [ALGORITHM],
      typ: KINDS[kind].typ,
      audience: KINDS[kind].audience,
      issuer: AGENTS_URL,
      requiredClaims: ["sub", "jti", "exp"],
    });
    return payload;
  } catch (error) {
    if (error instanceof errors.JOSEError) return null;
    throw error;
  }
}

/** The fields of a form, or null when one comes twice. */
async function formOf(request) {
  const fields = [...new URLSearchParams(await request.text())];
  return new Set(fields.map(([name]) => name)).size === fields.length ? Object.fromEntries(fields) : null;
}

const OTHER_TYPES = new Map([
  ["service_auth", "service_auth_not_enabled"],
  ["identity_assertion", "issuer_not_enabled"],
]);

async function signUp(request, { db, key }) {
  const body = await request.json().catch(() => null);
  if (body?.type !== "anonymous") {
    return refuse(400, OTHER_TYPES.get(body?.type) ?? "invalid_request", 'Send {"type":"anonymous"} as JSON. No other way to sign up is offered.');
  }
  const wait = await countUse(db, HOUR_MS, { "sign-ups": LIMITS.signUpsAnHour });
  if (wait) return slowDown(wait);

  const id = `reg_${crypto.randomUUID()}`;
  const expiresAt = Date.now() + SIGN_UP_DAYS * DAY_MS;
  const assertion = await sign("assertion", key, { id: crypto.randomUUID(), signUp: id, expiresAt });
  await addSignUp(db, id, expiresAt);
  return Response.json({
    registration_id: id,
    registration_type: "anonymous",
    identity_assertion: assertion,
    assertion_expires: new Date(expiresAt).toISOString(),
    pre_claim_scopes: SCOPES,
  }, { headers: NO_STORE });
}

async function issueToken(request, { db, key }) {
  const { grant_type: grant, assertion, scope, resource } = (await formOf(request)) ?? {};
  if (!grant || !assertion) return refuse(400, "invalid_request", "Send a form with grant_type and assertion, each once.");
  if (grant !== JWT_BEARER) return refuse(400, "unsupported_grant_type", `Use ${JWT_BEARER}.`);
  if (resource && !RESOURCES.includes(resource)) return refuse(400, "invalid_target", `The resource is ${AGENTS_URL}.`);
  const scopes = scope ? SCOPES.filter((known) => scope.split(" ").includes(known)) : SCOPES;
  if (!scopes.length || (scope && scope.split(" ").some((asked) => asked && !SCOPES.includes(asked)))) {
    return refuse(400, "invalid_scope", `Use one or both of: ${SCOPES.join(" ")}.`);
  }

  const claims = await read("assertion", assertion, key);
  if (!claims || !(await isSignedUp(db, claims.sub))) {
    return refuse(400, "invalid_grant", `The sign-up is not valid, has expired or was ended. Sign up again: ${AGENTS_URL}/auth.md`);
  }
  const { each, total } = LIMITS.tokensADay;
  const wait = await countUse(db, DAY_MS, { [`tokens:${claims.sub}`]: each, tokens: total });
  if (wait) return slowDown(wait);

  const now = Date.now();
  const expiresAt = Math.min(now + HOUR_MS, claims.exp * 1000);
  const granted = scopes.join(" ");
  return Response.json({
    access_token: await sign("access", key, { id: crypto.randomUUID(), signUp: claims.sub, expiresAt, claims: { scope: granted } }),
    token_type: "Bearer",
    expires_in: Math.floor((expiresAt - now) / 1000),
    scope: granted,
  }, { headers: NO_STORE });
}

async function revoke(request, { db, key }) {
  const { token } = (await formOf(request)) ?? {};
  if (!token) return refuse(400, "invalid_request", "Send a form with token, once.");
  const assertion = await read("assertion", token, key);
  const access = assertion ? null : await read("access", token, key);
  if (assertion) await endSignUp(db, assertion.sub);
  if (access) await revokeToken(db, access.sub, access.jti, access.exp * 1000);
  // A token that is not valid is already what the caller wants (RFC 7009, section 2.2).
  return new Response(null, { status: 200, headers: NO_STORE });
}

const endpoint = (limiter, handle) => async (request, env) => {
  if (request.method !== "POST") {
    return Response.json({ error: "method_not_allowed" }, { status: 405, headers: { ...NO_STORE, Allow: "POST" } });
  }
  try {
    const services = servicesOf(env);
    if (await isBurst(services[limiter], request)) return slowDown(BURST_SECONDS);
    return await handle(request, services);
  } catch (error) {
    console.error("agent sign-up failed", error);
    return refuse(503, "temporarily_unavailable", "The sign-up does not work at the moment. Everything else on the site does.", { "Retry-After": String(BURST_SECONDS) });
  }
};

export const SIGN_UP_ENDPOINTS = {
  [PATHS.identity]: endpoint("SIGN_UP_LIMITER", signUp),
  [PATHS.token]: endpoint("AGENT_LIMITER", issueToken),
  [PATHS.revoke]: endpoint("AGENT_LIMITER", revoke),
};

/**
 * Who sends an A2A request: `{db, signUp}`, or `{refused}` with the name of an
 * error in a2a-reply.js. Throws when it cannot be found out.
 */
export async function authenticate(request, env, scope) {
  const header = request.headers.get("Authorization");
  if (header === null) return { refused: "signIn" };
  const { db, key, AGENT_LIMITER } = servicesOf(env);
  if (await isBurst(AGENT_LIMITER, request)) return { refused: "slow", wait: BURST_SECONDS };
  const token = /^Bearer +(\S+)$/i.exec(header)?.[1];
  const claims = token ? await read("access", token, key) : null;
  if (!claims || !(await isSignedUp(db, claims.sub, claims.jti))) return { refused: "token" };
  return String(claims.scope).split(" ").includes(scope) ? { db, signUp: claims.sub } : { refused: "scope" };
}
