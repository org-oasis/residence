/**
 * What residence-oasis.com offers to AI agents, on top of the static site.
 *
 * GitHub Pages serves one version of each address, runs nothing, and its upload
 * leaves out folders that start with a dot. Cloudflare already proxies the
 * domain, so this Worker adds the rest: pages as Markdown for those who ask
 * (markdown.js), the catalogs under /.well-known/ (discovery.js), a search, an
 * MCP server (mcp.js), an A2A agent (a2a.js) and a sign-up for agents that want
 * their A2A tasks saved (signup.js).
 *
 * Everything that announces these services comes from here too. Without the
 * Worker the site works as before and announces nothing that is not there.
 */
import { SITE_URL } from "../../src/lib/site-url.ts";
import { createA2aEndpoint } from "./a2a.js";
import { DISCOVERY_LINKS, discoveryResponse } from "./discovery.js";
import { createMcpEndpoint } from "./mcp.js";
import { pageResponse } from "./markdown.js";
import { SIGN_UP_ENDPOINTS } from "./signup.js";
import { createSiteLoader } from "./site.js";
import { deleteExpired } from "./store.js";
import { TOOLS, resultsAsMarkdown, runTool } from "./tools.js";

const MAX_BODY_BYTES = 32 * 1024;
const loadSite = createSiteLoader();
const ENDPOINTS = { "/mcp": createMcpEndpoint(loadSite), "/a2a": createA2aEndpoint(loadSite), ...SIGN_UP_ENDPOINTS };
const searchTool = TOOLS.find(({ name }) => name === "search_site");

const plain = (status, text) => new Response(`${text}\n`, { status, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });

/** Browsers name the page that calls. No page but our own has a reason to. */
const isForeign = (request) => ![null, SITE_URL].includes(request.headers.get("Origin"));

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
  if (request.method !== "POST") return handle(request, env);
  const body = await readBody(request);
  if (!body) return plain(413, "The request is too large.");
  return handle(new Request(request.url, { method: "POST", headers: request.headers, body }), env);
}

async function searchResponse(url) {
  const query = url.searchParams.get("q")?.trim();
  if (!query) return plain(400, `Add keywords: ${SITE_URL}/.well-known/search?q=plage`);
  const language = url.searchParams.get("lang") ?? undefined;
  const { failed, text, data } = await runTool(searchTool, { query, language }, loadSite);
  if (failed) return plain(400, text);
  return new Response(`# Search results\n\n${resultsAsMarkdown(data.results)}\n`, {
    headers: { "Content-Type": "text/markdown; charset=utf-8", "Cache-Control": "public, max-age=600", "X-Content-Type-Options": "nosniff" },
  });
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const endpoint = Object.hasOwn(ENDPOINTS, url.pathname) ? ENDPOINTS[url.pathname] : null;
    if (endpoint) return callEndpoint(endpoint, request, env);
    // From here on, a failure of the Worker shows the site's own answer, not an error.
    ctx?.passThroughOnException();
    if (request.method !== "GET" && request.method !== "HEAD") return fetch(request);

    const own = url.pathname === "/.well-known/search" ? await searchResponse(url) : await discoveryResponse(url.pathname);
    if (own) return request.method === "HEAD" ? new Response(null, own) : own;
    return pageResponse(request, DISCOVERY_LINKS);
  },

  /** Once a day (infra/wrangler.toml). */
  async scheduled(_event, env) {
    await deleteExpired(env.DB);
  },
};
