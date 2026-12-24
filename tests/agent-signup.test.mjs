import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, setSystemTime, spyOn, test } from "bun:test";
import { SignJWT, UnsecuredJWT, decodeJwt } from "jose";
import worker from "../infra/worker/index.js";
import { JWT_BEARER, LIMITS, networkOf } from "../infra/worker/signup.js";
import { AGENTS_URL, SITE_URL } from "../src/lib/site-url.ts";
import { site } from "./agent-site.mjs";
import { createFakeD1 } from "./fake-d1.mjs";

const KEY = "synthetic-test-key-synthetic-test-key-000000";
const TODAY = new Date("2027-01-10T12:00:00Z");
const DAY_MS = 24 * 60 * 60 * 1000;
const TRIPS = ["11111111-1111-4111-8111-111111111111", "22222222-2222-4222-8222-222222222222"];
const STAY = { arrival: "2027-07-10", departure: "2027-07-12", guests: 2, apartment: "studio-deluxe-1" };

let env;
let siteWorks = true;
const limiter = (limit) => {
  const counts = new Map();
  return { limit: async ({ key }) => {
    counts.set(key, (counts.get(key) ?? 0) + 1);
    return { success: counts.get(key) <= limit };
  } };
};

const originalFetch = globalThis.fetch;
beforeAll(async () => {
  globalThis.fetch = async (request) => {
    if (new URL(request.url).pathname !== "/agents.json") return new Response("<p>page</p>", { headers: { "Content-Type": "text/html" } });
    return siteWorks ? Response.json(site) : new Response("down", { status: 500 });
  };
});
afterAll(() => { globalThis.fetch = originalFetch; });
beforeEach(() => {
  setSystemTime(TODAY);
  siteWorks = true;
  env = { DB: createFakeD1(), AGENT_SIGNING_KEY: KEY, SIGN_UP_LIMITER: limiter(1000), AGENT_LIMITER: limiter(1000) };
});
afterEach(() => setSystemTime());

const call = (path, init, headers) => worker.fetch(new Request(`${AGENTS_URL}${path}`, { ...init, headers }), env);
const identify = (body = { type: "anonymous" }, headers = {}) =>
  call("/agent/identity", { method: "POST", body: typeof body === "string" ? body : JSON.stringify(body) }, { "Content-Type": "application/json", ...headers });
const form = (path, fields) => call(path, { method: "POST", body: new URLSearchParams(fields).toString() }, { "Content-Type": "application/x-www-form-urlencoded" });
const trade = (assertion, more) => form("/oauth2/token", { grant_type: JWT_BEARER, assertion, ...more });
const revoke = (token) => form("/oauth2/revoke", { token });
const rpc = (method, params, token) =>
  call("/a2a", { method: "POST", body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }) }, { "A2A-Version": "1.0", ...(token && { Authorization: `Bearer ${token}` }) });
const message = (part, more = {}) => ({ message: { messageId: "m1", role: "ROLE_USER", parts: [part], ...more } });
const quote = (input, more) => message({ data: { skill: "estimate-stay", arguments: input } }, more);
const send = async (params, token) => (await rpc("SendMessage", params, token)).json();
const codeOf = async (response) => (await response.json()).error.code;

async function signUp(scope) {
  const { identity_assertion: assertion } = await (await identify()).json();
  const { access_token: token } = await (await trade(assertion, scope && { scope })).json();
  return { assertion, token };
}

describe("sign-up", () => {
  test("gives an assertion without asking who calls, and stores a random ID only", async () => {
    const response = await identify();
    expect(response.status).toBe(200);
    expect(response.headers.get("Cache-Control")).toBe("no-store");
    const made = await response.json();
    expect(made).toMatchObject({ registration_type: "anonymous", assertion_expires: "2027-02-08T12:00:00.000Z", pre_claim_scopes: ["tasks:read", "tasks:write"] });
    expect(env.DB.rows("sign_ups")).toEqual([{ id: made.registration_id, expires_at: Date.parse("2027-02-08T12:00:00Z") }]);
  });

  test.each([
    [{ type: "service_auth" }, "service_auth_not_enabled"],
    [{ type: "identity_assertion" }, "issuer_not_enabled"],
    [{ type: "constructor" }, "invalid_request"],
    [{}, "invalid_request"],
    ["null", "invalid_request"],
    ["{", "invalid_request"],
  ])("refuses %j", async (body, error) => {
    const response = await identify(body);
    expect(response.status).toBe(400);
    expect((await response.json()).error).toBe(error);
    expect(env.DB.rows("sign_ups")).toEqual([]);
  });

  test("only POST works, and not from the page of another site", async () => {
    for (const path of ["/agent/identity", "/oauth2/token", "/oauth2/revoke"]) {
      const response = await call(path);
      expect([response.status, response.headers.get("Allow")]).toEqual([405, "POST"]);
    }
    expect((await identify(undefined, { Origin: "https://elsewhere.test" })).status).toBe(403);
  });

  test("one network is slowed down, and the total has a limit that a refusal does not raise", async () => {
    env.SIGN_UP_LIMITER = limiter(1);
    const from = (address) => identify(undefined, { "CF-Connecting-IP": address });
    expect((await from("2001:db8:1:1::1")).status).toBe(200);
    const again = await from("2001:db8:1:2::9");
    expect([again.status, again.headers.get("Retry-After")]).toEqual([429, "60"]);
    expect((await from("2001:db8:2::1")).status).toBe(200);

    env.SIGN_UP_LIMITER = limiter(1000);
    for (let count = 2; count < LIMITS.signUpsAnHour; count += 1) expect((await identify()).status).toBe(200);
    const [before] = env.DB.rows("uses");
    const refused = await identify();
    expect([refused.status, refused.headers.get("Retry-After"), (await refused.json()).error]).toEqual([429, "3600", "rate_limited"]);
    expect(env.DB.rows("uses")).toEqual([before]);
    expect(env.DB.rows("sign_ups")).toHaveLength(LIMITS.signUpsAnHour);
    setSystemTime(new Date(TODAY.getTime() + DAY_MS / 24));
    expect((await identify()).status).toBe(200);
  });

  test("an IPv6 block counts as one network", () => {
    expect(["203.0.113.7", "2001:db8:1:2:3:4:5:6", "2001:db8:1::6", "2001::6", "::1"].map(networkOf))
      .toEqual(["203.0.113.7", "2001:db8:1", "2001:db8:1", "2001:0:0", "0:0:0"]);
  });
});

describe("access tokens", () => {
  test("last an hour and have the scope asked for", async () => {
    const { assertion } = await signUp();
    const response = await trade(assertion);
    expect(response.headers.get("Cache-Control")).toBe("no-store");
    expect(await response.json()).toMatchObject({ token_type: "Bearer", expires_in: 3600, scope: "tasks:read tasks:write" });
    expect((await (await trade(assertion, { scope: "tasks:read", resource: `${AGENTS_URL}/a2a` })).json()).scope).toBe("tasks:read");
    // The address that the main domain announces.
    expect((await trade(assertion, { resource: SITE_URL })).status).toBe(200);
  });

  test("never outlive the sign-up", async () => {
    const { assertion } = await signUp();
    setSystemTime(new Date(Date.parse("2027-02-08T11:50:00Z")));
    expect((await (await trade(assertion)).json()).expires_in).toBe(600);
    setSystemTime(new Date(Date.parse("2027-02-08T12:00:01Z")));
    expect((await (await trade(assertion)).json()).error).toBe("invalid_grant");
  });

  test("are refused for a wrong request", async () => {
    const { assertion, token } = await signUp();
    const errorOf = async (response) => [response.status, (await response.json()).error];
    expect(await errorOf(await form("/oauth2/token", { assertion }))).toEqual([400, "invalid_request"]);
    expect(await errorOf(await call("/oauth2/token", { method: "POST", body: `grant_type=${JWT_BEARER}&assertion=${assertion}&assertion=${assertion}` }))).toEqual([400, "invalid_request"]);
    expect(await errorOf(await form("/oauth2/token", { grant_type: "client_credentials", assertion }))).toEqual([400, "unsupported_grant_type"]);
    expect(await errorOf(await trade(assertion, { scope: "tasks:read admin" }))).toEqual([400, "invalid_scope"]);
    expect(await errorOf(await trade(assertion, { resource: "https://elsewhere.test" }))).toEqual([400, "invalid_target"]);
    expect(await errorOf(await trade(`${assertion}x`))).toEqual([400, "invalid_grant"]);
    expect(await errorOf(await trade(token))).toEqual([400, "invalid_grant"]);
  });

  test("a forged credential opens nothing", async () => {
    const { assertion, token } = await signUp();
    const { sub, jti } = decodeJwt(token);
    const forge = ({ key = KEY, alg = "HS256", typ = "at+jwt", issuer = AGENTS_URL, audience = AGENTS_URL, expires = "1h", subject = sub }) =>
      new SignJWT({ scope: "tasks:read tasks:write" }).setProtectedHeader({ alg, typ }).setIssuer(issuer).setAudience(audience).setSubject(subject).setJti(jti)
        .setExpirationTime(expires).sign(new TextEncoder().encode(key));
    // The forge itself works: only what is changed below is refused.
    expect((await rpc("ListTasks", {}, await forge({}))).status).toBe(200);
    const forged = await Promise.all([
      forge({ key: `${KEY}1` }), forge({ alg: "HS512", key: KEY.repeat(2) }), forge({ typ: "JWT" }), forge({ issuer: "https://elsewhere.test" }),
      forge({ audience: "https://elsewhere.test" }), forge({ expires: new Date(TODAY.getTime() - 1000) }), forge({ subject: "reg_unknown" }),
    ]);
    const unsigned = new UnsecuredJWT({ scope: "tasks:read" }).setIssuer(AGENTS_URL).setAudience(AGENTS_URL).setSubject(sub).setJti(jti).setExpirationTime("1h").encode();
    for (const wrong of [...forged, unsigned, assertion, `${token}x`, "not-a-token"]) {
      const response = await rpc("ListTasks", {}, wrong);
      expect([response.status, response.headers.get("WWW-Authenticate")]).toEqual([401, expect.stringContaining('error="invalid_token"')]);
    }
  });

  test("have a daily limit for each sign-up", async () => {
    const [first, second] = [await signUp(), await signUp()];
    for (let count = 1; count < LIMITS.tokensADay.each; count += 1) expect((await trade(first.assertion)).status).toBe(200);
    expect((await trade(first.assertion)).status).toBe(429);
    expect((await trade(second.assertion)).status).toBe(200);
  });
});

describe("sign-out", () => {
  test("an access token ends alone, at once", async () => {
    const { assertion, token } = await signUp();
    expect((await revoke(token)).status).toBe(200);
    expect((await rpc("ListTasks", {}, token)).status).toBe(401);
    const { access_token: next } = await (await trade(assertion)).json();
    expect((await rpc("ListTasks", {}, next)).status).toBe(200);
  });

  test("the assertion ends the sign-up with its tokens and tasks", async () => {
    const { assertion, token } = await signUp();
    const other = await signUp();
    await send(quote(STAY), token);
    await send(quote(STAY), other.token);
    expect((await revoke(assertion)).status).toBe(200);
    expect(env.DB.rows("tasks")).toHaveLength(1);
    expect((await rpc("ListTasks", {}, token)).status).toBe(401);
    expect((await (await trade(assertion)).json()).error).toBe("invalid_grant");
    expect((await (await rpc("ListTasks", {}, other.token)).json()).result.totalSize).toBe(1);
  });

  test("a token that is not valid is no error, a missing one is", async () => {
    expect((await revoke("not-a-token")).status).toBe(200);
    expect((await form("/oauth2/revoke", {})).status).toBe(400);
  });

  test("a sign-out while an answer is saved leaves nothing behind and says so", async () => {
    const { assertion, token } = await signUp();
    const { batch } = env.DB;
    env.DB.batch = async (statements) => {
      env.DB.batch = batch;
      await revoke(assertion);
      return batch(statements);
    };
    expect((await rpc("SendMessage", quote(STAY), token)).status).toBe(401);
    expect(env.DB.rows("tasks")).toEqual([]);
  });
});

describe("saved tasks", () => {
  test("an estimate is saved with a message for the guest, and can be read again", async () => {
    const { token } = await signUp();
    const { result: { task } } = await send(quote(STAY, { contextId: TRIPS[0] }), token);
    expect(task).toMatchObject({ contextId: TRIPS[0], status: { state: "TASK_STATE_COMPLETED" }, metadata: { skill: "estimate-stay", arguments: STAY } });
    const [{ text }, { data }] = task.artifacts[0].parts;
    expect(data.estimates[0].totalDzd).toBe(20000);
    expect(decodeURIComponent(data.messageLink)).toContain("Appartement : Studio, N°1\nArrivée : 2027-07-10\nDépart : 2027-07-12\nNombre de personnes : 2");
    expect(text).toContain(data.messageLink);
    expect((await (await rpc("GetTask", { id: task.id }, token)).json()).result).toEqual(task);
  });

  test("the words of a message are not stored", async () => {
    const { token } = await signUp();
    await send(message({ text: "Je m'appelle Synthetic Name, 0550 00 00 00, plage" }), token);
    await send(quote({ ...STAY, arrival: "Synthetic", "Synthetic Name": "0550" }), token);
    await send(quote({ guests: "Synthetic" }), token);
    await send(quote({ ...STAY, apartment: "Synthetic Name 0550" }), token);
    // They look like dates, but no calendar has them.
    await send(quote({ arrival: "0550-12-34", departure: "0550-88-77" }), token);
    const stored = JSON.stringify(["sign_ups", "revoked_tokens", "tasks", "uses"].map((table) => env.DB.rows(table)));
    expect(env.DB.rows("tasks")).toHaveLength(5);
    expect(stored).not.toMatch(/Synthetic|0550/);
    expect(stored).not.toContain(token);
  });

  test("a missing detail is asked for, and the next message continues the task", async () => {
    const { token } = await signUp();
    const { result: { task: open } } = await send(quote({ guests: 2, apartment: "studio-deluxe-1" }), token);
    expect(open.status).toMatchObject({ state: "TASK_STATE_INPUT_REQUIRED", message: { role: "ROLE_AGENT", taskId: open.id } });
    expect(open.status.message.parts[0].text).toContain("Needed: arrival (First night, YYYY-MM-DD), departure");
    expect(open.artifacts).toEqual([]);

    const next = async (part, more) => (await send(message(part, { taskId: open.id, ...more }), token)).result.task;
    expect((await next({ text: "From 2027-07-10" })).status.state).toBe("TASK_STATE_INPUT_REQUIRED");
    // A date before the arrival is a real date, so the agent hears why it does not work.
    expect((await next({ data: { arguments: { departure: "2027-07-01" } } })).status.message.parts[0].text).toContain("departure must be after arrival");
    const done = await next({ text: "2027-07-10 to 2027-07-12" }, { contextId: open.contextId });
    expect(done).toMatchObject({ id: open.id, contextId: open.contextId, status: { state: "TASK_STATE_COMPLETED" }, metadata: { arguments: STAY } });
    expect(env.DB.rows("tasks")).toHaveLength(1);
    expect(await codeOf(await rpc("SendMessage", message({ text: "again" }, { taskId: open.id }), token))).toBe(-32004);
  });

  test("two answers to one question at the same moment do not both count", async () => {
    const { token } = await signUp();
    const { result: { task } } = await send(quote({}), token);
    const answerOpen = () => send(quote(STAY, { taskId: task.id }), token);
    const { prepare } = env.DB;
    let faster;
    let isFirst = true;
    // The second answer arrives after the first one read the task and before it writes.
    env.DB.prepare = (sql) => {
      if (!isFirst || !sql.includes("UPDATE tasks")) return prepare(sql);
      isFirst = false;
      return { bind: (...values) => ({ run: async () => { faster = await answerOpen(); return prepare(sql).bind(...values).run(); } }) };
    };
    const slower = await answerOpen();
    expect(faster.result.task.status.state).toBe("TASK_STATE_COMPLETED");
    expect(slower.error.code).toBe(-32603);
  });

  test("only a task that waits can be canceled", async () => {
    const { token } = await signUp();
    const { result: { task: open } } = await send(quote({}), token);
    const { result: { task: done } } = await send(quote(STAY), token);
    expect((await (await rpc("CancelTask", { id: open.id }, token)).json()).result).toMatchObject({ id: open.id, status: { state: "TASK_STATE_CANCELED" } });
    for (const { id } of [open, done]) expect(await codeOf(await rpc("CancelTask", { id }, token))).toBe(-32002);
  });

  test("another agent cannot tell a foreign task from one that does not exist", async () => {
    const [mine, other] = [await signUp(), await signUp()];
    const { result: { task } } = await send(quote({}), mine.token);
    const answers = (id) => Promise.all([
      rpc("GetTask", { id }, other.token), rpc("CancelTask", { id }, other.token), rpc("SendMessage", quote(STAY, { taskId: id }), other.token),
    ].map(async (response) => (await response).json()));
    const foreign = await answers(task.id);
    expect(foreign.map(({ error }) => error.code)).toEqual([-32001, -32001, -32001]);
    expect(foreign).toEqual(await answers("unknown"));
    expect((await (await rpc("ListTasks", {}, other.token)).json()).result).toEqual({ tasks: [], nextPageToken: "", pageSize: 50, totalSize: 0 });
  });

  test("the list has pages, the latest first, and filters", async () => {
    const { token } = await signUp();
    const list = async (params) => (await (await rpc("ListTasks", params, token)).json()).result;
    const ids = [];
    for (let count = 0; count < 12; count += 1) {
      // Pairs at the same moment, so that a page can end between two equal times.
      setSystemTime(new Date(TODAY.getTime() + Math.floor(count / 2) * 1000));
      ids.push((await send(count === 3 ? quote({}) : quote(STAY, { contextId: TRIPS[count % 2] }), token)).result.task.id);
    }
    const seen = [];
    let pageToken = "";
    do {
      const page = await list({ pageSize: 5, pageToken });
      expect(page).toMatchObject({ pageSize: 5, totalSize: 12 });
      seen.push(...page.tasks);
      pageToken = page.nextPageToken;
    } while (pageToken);
    expect(seen.map(({ id }) => id).sort()).toEqual([...ids].sort());
    const times = seen.map(({ status }) => status.timestamp);
    expect(times).toEqual([...times].sort().reverse());
    expect(seen.some((task) => "artifacts" in task)).toBe(false);
    expect(seen.find(({ id }) => id === ids[3]).status.message.parts).toHaveLength(1);

    expect((await list({ contextId: TRIPS[1] })).totalSize).toBe(5);
    expect((await list({ status: "TASK_STATE_INPUT_REQUIRED" })).tasks.map(({ id }) => id)).toEqual([ids[3]]);
    expect((await list({ statusTimestampAfter: "2027-01-10T12:00:05Z" })).totalSize).toBe(2);
    const full = await list({ includeArtifacts: true, pageSize: 50 });
    expect([full.pageSize, full.tasks.length]).toEqual([10, 10]);
    expect(full.tasks[0].artifacts[0].parts[1].data.estimates).toHaveLength(1);
  });

  test("a wrong list request is refused", async () => {
    const { token } = await signUp();
    for (const params of [{ pageSize: 0 }, { pageSize: 101 }, { status: "DONE" }, { pageToken: "1 OR 1=1" }, { statusTimestampAfter: "yesterday" }, { contextId: 5 }]) {
      expect(await codeOf(await rpc("ListTasks", params, token))).toBe(-32602);
    }
  });

  test("the newest 50 are kept", async () => {
    const { token } = await signUp();
    const first = (await send(quote(STAY), token)).result.task.id;
    for (let count = 1; count <= 50; count += 1) {
      setSystemTime(new Date(TODAY.getTime() + count * 1000));
      await send(quote(STAY), token);
    }
    expect(env.DB.rows("tasks")).toHaveLength(50);
    expect(await codeOf(await rpc("GetTask", { id: first }, token))).toBe(-32001);
  });

  test("a day has a number of saves", async () => {
    const { token } = await signUp();
    // What is not saved does not count.
    await send(message({ data: { skill: "book" } }), token);
    for (let count = 0; count < LIMITS.savesADay.each; count += 1) expect(await send(quote(STAY), token)).toHaveProperty("result.task");
    const refused = await rpc("SendMessage", quote(STAY), token);
    expect([refused.status, refused.headers.get("Retry-After")]).toEqual([429, String(12 * 60 * 60)]);
    expect((await rpc("SendMessage", quote(STAY))).status).toBe(200);
  });

  test("a token with too little scope reads, but does not save or cancel", async () => {
    const { token } = await signUp("tasks:read");
    expect((await rpc("ListTasks", {}, token)).status).toBe(200);
    for (const [method, params] of [["SendMessage", quote(STAY)], ["CancelTask", { id: "x" }]]) {
      const response = await rpc(method, params, token);
      expect([response.status, response.headers.get("WWW-Authenticate")]).toEqual([403, expect.stringContaining('error="insufficient_scope", scope="tasks:write"')]);
    }
  });

  test("an answer that is only an error is told, not saved", async () => {
    // Later than every other test, so that the site is read again.
    setSystemTime(new Date(TODAY.getTime() + 900 * DAY_MS));
    const { token } = await signUp();
    expect((await send(message({ data: { skill: "book" } }), token)).result.message.parts[0].text).toContain("Unknown skill");
    siteWorks = false;
    const logged = spyOn(console, "error").mockImplementation(() => {});
    expect((await send(quote(STAY), token)).result.message.parts[0].text).toContain("cannot be read at the moment");
    // Without the list of apartments, a name in that place cannot be told from an apartment.
    expect((await send(quote({ apartment: "Synthetic Name 0550" }), token)).result).not.toHaveProperty("task");
    logged.mockRestore();
    expect(env.DB.rows("tasks")).toEqual([]);
  });

  test("a context that is not a UUID is refused", async () => {
    const { token } = await signUp();
    for (const contextId of ["Synthetic.Name:0550-00-00-00", `${TRIPS[0]}0`, 7]) {
      expect(await codeOf(await rpc("SendMessage", quote(STAY, { contextId }), token))).toBe(-32602);
    }
  });
});

describe("without a token", () => {
  test("a message is answered as before and nothing is stored", async () => {
    const { result } = await send(quote(STAY));
    expect(result.message.parts[1].data.estimates[0].totalDzd).toBe(20000);
    expect(["sign_ups", "tasks", "uses"].flatMap((table) => env.DB.rows(table))).toEqual([]);
  });

  test("saved tasks are closed, and the answer leads to the sign-up", async () => {
    for (const method of ["GetTask", "ListTasks", "CancelTask"]) {
      const response = await rpc(method, { id: "x" });
      expect([response.status, response.headers.get("WWW-Authenticate")]).toEqual([401, expect.stringContaining(`resource_metadata="${AGENTS_URL}/.well-known/oauth-protected-resource"`)]);
      expect((await response.json()).error).toMatchObject({ code: -32000, message: expect.stringContaining("/auth.md") });
    }
  });
});

describe("a Worker without its database, key or limiter", () => {
  let logged;
  beforeEach(() => { logged = spyOn(console, "error").mockImplementation(() => {}); });
  afterEach(() => logged.mockRestore());

  test.each([
    ["nothing", () => undefined],
    ["a short key", () => ({ ...env, AGENT_SIGNING_KEY: "short" })],
    ["a limiter that fails", () => ({ ...env, SIGN_UP_LIMITER: { limit: async () => { throw new Error("down"); } }, AGENT_LIMITER: { limit: async () => { throw new Error("down"); } } })],
    ["a database that fails", () => ({ ...env, DB: { prepare: () => { throw new Error("quota"); } } })],
  ])("with %s, only the sign-up says no", async (_name, change) => {
    const { token } = await signUp();
    env = change();
    expect((await identify()).status).toBe(503);
    const saved = await rpc("SendMessage", quote(STAY), token);
    expect([saved.status, saved.headers.get("Retry-After")]).toEqual([503, "60"]);
    expect((await rpc("SendMessage", quote(STAY))).status).toBe(200);
    expect((await call("/.well-known/agent-card.json")).status).toBe(200);
    expect(JSON.stringify(logged.mock.calls)).not.toContain(KEY);
  });
});

test("the daily cleanup removes what has expired and nothing else", async () => {
  const old = await signUp();
  await send(quote(STAY), old.token);
  await revoke(old.token);
  setSystemTime(new Date(TODAY.getTime() + 20 * DAY_MS));
  const recent = await signUp();
  await send(quote(STAY), recent.token);
  setSystemTime(new Date(TODAY.getTime() + 29 * DAY_MS));
  await worker.scheduled({}, env);
  expect(env.DB.rows("sign_ups")).toEqual([expect.objectContaining({ id: decodeJwt(recent.assertion).sub })]);
  expect(env.DB.rows("tasks")).toHaveLength(1);
  expect([env.DB.rows("revoked_tokens"), env.DB.rows("uses")]).toEqual([[], []]);
});

describe("published files", () => {
  const read = async (path) => (await call(path)).json();

  test("the guide and the metadata name the addresses that work", async () => {
    const guide = await call("/auth.md");
    expect(guide.headers.get("Content-Type")).toContain("text/markdown");
    const text = await guide.text();
    const server = await read("/.well-known/oauth-authorization-server");
    const resource = await read("/.well-known/oauth-protected-resource");
    const card = await read("/.well-known/agent-card.json");
    const endpoints = [server.token_endpoint, server.revocation_endpoint, server.agent_auth.identity_endpoint];
    for (const url of endpoints) {
      expect(text).toContain(url);
      expect((await call(url.slice(AGENTS_URL.length), { method: "POST", body: "" })).status).toBe(400);
    }
    expect(server).toMatchObject({ issuer: AGENTS_URL, scopes_supported: resource.scopes_supported, agent_auth: { skill: `${AGENTS_URL}/auth.md`, identity_types_supported: ["anonymous"] } });
    expect(resource.authorization_servers).toEqual([AGENTS_URL]);
    expect(card.securitySchemes.savedTasks.httpAuthSecurityScheme.scheme).toBe("Bearer");
    // Optional: a requirement here would keep out agents that did not sign up.
    expect(card).not.toHaveProperty("securityRequirements");
    expect(text).not.toMatch(/@|eyJ/);
  });
});
