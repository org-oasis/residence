/**
 * What Résidence Oasis offers to AI agents, at agents.residence-oasis.com: a
 * search, an MCP server (mcp.js), an A2A agent (a2a.js) and a sign-up for agents
 * that want their A2A tasks saved (signup.js).
 *
 * It has its own address because GitHub Pages runs nothing, and because the main
 * domain cannot go through Cloudflare (README, "Cloudflare"). The site publishes
 * the catalogs that lead here (discovery.js) and works without this Worker.
 */
import { AGENTS_URL, SITE_URL } from "../../src/lib/site-url.ts";
import { createA2aEndpoint } from "./a2a.js";
import { SEARCH, discoveryResponse } from "./discovery.js";
import { createMcpEndpoint } from "./mcp.js";
import { SIGN_UP_ENDPOINTS } from "./signup.js";
import { createSiteLoader } from "./site.js";
import { deleteExpired } from "./store.js";
import { TOOLS, resultsAsMarkdown, runTool } from "./tools.js";

const MAX_BODY_BYTES = 32 * 1024;
const loadSite = createSiteLoader();
const ENDPOINTS = { "/mcp": createMcpEndpoint(loadSite), "/a2a": createA2aEndpoint(loadSite), ...SIGN_UP_ENDPOINTS };
const searchTool = TOOLS.find(({ name }) => name === "search_site");

const plain = (status, text, headers) =>
  new Response(`${text}\n`, { status, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store", ...headers } });

/** Browsers name the page that calls. No page but our own has a reason to. */
const isForeign = (request) => ![null, SITE_URL, AGENTS_URL].includes(request.headers.get("Origin"));

/** The pages of the site call from another address (src/lib/agent-tools.ts), so a browser asks first. */
const PREFLIGHT = { "Access-Control-Allow-Methods": "POST", "Access-Control-Allow-Headers": "Content-Type", "Access-Control-Max-Age": "86400" };
function forOurPages(response) {
  const readable = new Response(response.body, response);
  readable.headers.set("Access-Control-Allow-Origin", SITE_URL);
  return readable;
}

/** The body, or null as soon as it is too large: its declared length may be missing or wrong. */
async function readBody(request) {
  if (Number(request.headers.get("Content-Length")) > MAX_BODY_BYTES) return null;
  const chunks = [];
  let size = 0;
  for await (const chunk of request.body ?? []) {
    size += chunk.byteLength;
    if (size > MAX_BODY_BYTES) return null;
    chunks.push(chunk);
  }
  return new Blob(chunks).arrayBuffer();
}

async function callEndpoint(handle, request, env) {
  if (isForeign(request)) return plain(403, "Calls from the pages of other sites are not accepted.");
  if (request.method === "OPTIONS") return forOurPages(new Response(null, { status: 204, headers: PREFLIGHT }));
  if (request.method !== "POST") return handle(request, env);
  const body = await readBody(request);
  if (!body) return plain(413, "The request is too large.");
  return forOurPages(await handle(new Request(request.url, { method: "POST", headers: request.headers, body }), env));
}

async function searchResponse(url) {
  const query = url.searchParams.get("q")?.trim();
  if (!query) return plain(400, `Add keywords: ${AGENTS_URL}${SEARCH}?q=plage`);
  const language = url.searchParams.get("lang") ?? undefined;
  const { failed, text, data } = await runTool(searchTool, { query, language }, loadSite);
  if (failed) return plain(400, text);
  return new Response(`# Search results\n\n${resultsAsMarkdown(data.results)}\n`, {
    headers: { "Content-Type": "text/markdown; charset=utf-8", "Cache-Control": "public, max-age=600", "X-Content-Type-Options": "nosniff", "X-Robots-Tag": "noindex" },
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const endpoint = Object.hasOwn(ENDPOINTS, url.pathname) ? ENDPOINTS[url.pathname] : null;
    if (endpoint) return callEndpoint(endpoint, request, env);
    if (request.method !== "GET" && request.method !== "HEAD") return plain(405, "Only GET works here.", { Allow: "GET, HEAD" });

    const found = url.pathname === SEARCH ? await searchResponse(url) : await discoveryResponse(url.pathname);
    const response = found ?? plain(404, `Nothing is here. This address is for AI agents: ${AGENTS_URL}/auth.md\nThe site is at ${SITE_URL}/`);
    return request.method === "HEAD" ? new Response(null, response) : response;
  },

  /** Once a day (infra/wrangler.toml). */
  async scheduled(_event, env) {
    await deleteExpired(env.DB);
  },
};
