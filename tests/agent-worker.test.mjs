import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { createHash } from "node:crypto";
import { chooseTool } from "../infra/worker/a2a-message.js";
import { siteFiles } from "../infra/worker/discovery.js";
import worker from "../infra/worker/index.js";
import { searchPages } from "../infra/worker/search.js";
import { createSiteLoader } from "../infra/worker/site.js";
import { StayError, estimateStay } from "../infra/worker/stay.js";
import { TOOLS } from "../infra/worker/tools.js";
import { AGENT_LINKS, CATALOGS } from "../src/lib/agent-links.ts";
import { AGENTS_URL, SITE_URL } from "../src/lib/site-url.ts";
import { site } from "./agent-site.mjs";

const TODAY = Date.parse("2027-01-10T12:00:00Z");

const originalFetch = globalThis.fetch;
beforeAll(() => {
  globalThis.fetch = async (request) =>
    new URL(request.url).pathname === "/agents.json" ? Response.json(site) : new Response("<p>page</p>", { headers: { "Content-Type": "text/html" } });
});
afterAll(() => { globalThis.fetch = originalFetch; });

const get = (path, init) => worker.fetch(new Request(`${AGENTS_URL}${path}`, init));
const post = (path, body, headers = {}) =>
  get(path, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json, text/event-stream", ...headers },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });

describe("price of a stay", () => {
  const estimate = (input) => estimateStay(site, input, TODAY);

  test("each night has the rate of its own season", () => {
    // 29 and 30 June at the base rate, 1 July in high season.
    const { nights, estimates } = estimate({ arrival: "2027-06-29", departure: "2027-07-02", apartment: "studio-deluxe-1" });
    expect(nights).toBe(3);
    expect(estimates[0]).toMatchObject({ totalDzd: 18000, totalEurApprox: 72, longStayDiscountDzd: 0, extraGuests: 0 });
  });

  test("seven nights are discounted, extra guests are not", () => {
    const [stay] = estimate({ arrival: "2027-02-01", departure: "2027-02-08", guests: 5, apartment: "studio-deluxe-1" }).estimates;
    expect(stay).toMatchObject({ nightsTotalDzd: 28000, longStayDiscountDzd: 2800, extraGuestsTotalDzd: 14000, totalDzd: 39200 });
  });

  test("without an apartment, those that fit are compared, cheapest first", () => {
    const slugs = (guests) => estimate({ arrival: "2027-02-01", departure: "2027-02-02", guests }).estimates.map(({ apartment }) => apartment);
    expect(slugs(2)).toEqual(["studio-deluxe-1", "f3-terrasse-7"]);
    expect(slugs(6)).toEqual(["f3-terrasse-7"]);
  });

  test.each([
    ["a day that does not exist", { arrival: "2027-02-30", departure: "2027-03-02" }],
    ["another date format", { arrival: "01/02/2027", departure: "2027-03-02" }],
    ["a departure before the arrival", { arrival: "2027-02-05", departure: "2027-02-05" }],
    ["a stay in the past", { arrival: "2026-12-01", departure: "2026-12-03" }],
    ["a stay without end", { arrival: "2027-02-05", departure: "2029-02-05" }],
    ["an unknown apartment", { arrival: "2027-02-05", departure: "2027-02-06", apartment: "villa" }],
    ["too many people", { arrival: "2027-02-05", departure: "2027-02-06", guests: 11 }],
  ])("refuses %s", (_, input) => {
    expect(() => estimate(input)).toThrow(StayError);
  });
});

describe("search", () => {
  const paths = (input) => searchPages(site, input).map(({ url }) => url.replace(SITE_URL, ""));

  test("ignores accents and puts the page with the most words first", () => {
    expect(paths({ query: "ETE plage" })).toEqual(["/fr/blog/ete/", "/fr/attractions/"]);
  });

  test("answers Arabic words with Arabic pages, and keeps to the language asked", () => {
    expect(paths({ query: "شاطئ" })).toEqual(["/ar/attractions/"]);
    expect(paths({ query: "Jeanne", language: "en" })).toEqual(["/en/attractions/"]);
  });

  test("the public address answers in Markdown, also when nothing matches", async () => {
    const found = await get("/.well-known/search?q=beaches");
    expect(found.headers.get("Content-Type")).toStartWith("text/markdown");
    expect(await found.text()).toContain(`](${SITE_URL}/en/attractions/)`);
    const nothing = await get("/.well-known/search?q=zzzz");
    expect(nothing.status).toBe(200);
    expect((await get("/.well-known/search")).status).toBe(400);
    expect((await get("/.well-known/search?q=a&lang=de")).status).toBe(400);
  });
});

describe("site data", () => {
  test("is kept for a while, and a failed read is tried again", async () => {
    let reads = 0;
    let time = 0;
    const load = createSiteLoader(async () => { if (++reads === 1) throw new Error("down"); return { reads }; }, () => time);
    await expect(load()).rejects.toThrow("down");
    expect(await load()).toEqual({ reads: 2 });
    expect(await load()).toEqual({ reads: 2 });
    time = 6 * 60 * 1000;
    expect(await load()).toEqual({ reads: 3 });
  });
});

describe("catalogs", () => {
  const read = async (path) => (await get(path)).json();

  test("every address they give is published by the site or answered by the Worker", async () => {
    const published = await siteFiles();
    const text = Object.values(published).join(" ");
    const addressesAt = (origin) => new Set([...text.matchAll(new RegExp(`${origin}(/[\\w./-]*[\\w-])`, "g"))].map(([, path]) => path));

    // The build makes the other files (scripts/generate-agent-files.mjs, scripts/generate-llms.mjs, public/).
    const built = ["/llms.txt", "/agents.json", "/icon-512.png"];
    const onSite = [...addressesAt(SITE_URL)];
    expect(onSite.length).toBeGreaterThan(3);
    expect(onSite.filter((path) => !(path in published) && !built.includes(path))).toEqual([]);

    const atWorker = [...addressesAt(AGENTS_URL)];
    expect(atWorker).toEqual(expect.arrayContaining(["/mcp", "/a2a", "/auth.md", "/.well-known/search", "/agent/identity"]));
    for (const path of atWorker) expect([path, (await get(path)).status]).not.toEqual([path, 404]);
  });

  test("the site publishes every file that its pages link to, and no server that it is not", async () => {
    const published = await siteFiles();
    for (const { href } of AGENT_LINKS) if (href !== "/llms.txt") expect(published).toHaveProperty([href]);
    expect(JSON.parse(published["/.well-known/oauth-protected-resource"])).toMatchObject({ resource: SITE_URL, authorization_servers: [AGENTS_URL] });
    // Its issuer has to be the address it is read from (RFC 8414).
    expect(published).not.toHaveProperty(["/.well-known/oauth-authorization-server"]);
    expect((await read("/.well-known/oauth-authorization-server")).issuer).toBe(AGENTS_URL);
  });

  test("the skill has the fingerprint that its index publishes", async () => {
    const { skills: [skill] } = await read("/.well-known/agent-skills/index.json");
    const file = await (await get(skill.url)).text();
    expect(skill.digest).toBe(`sha256:${createHash("sha256").update(file).digest("hex")}`);
    expect(file).toStartWith(`---\nname: ${skill.name}\n`);
  });

  test("both cards offer the same tools, and no email address", async () => {
    const [mcp, a2a] = [await read("/.well-known/mcp/server-card.json"), await read("/.well-known/agent-card.json")];
    expect(mcp.tools.map(({ name }) => name)).toEqual(TOOLS.map(({ name }) => name));
    expect(a2a.skills.map(({ id }) => id.replaceAll("-", "_"))).toEqual(TOOLS.map(({ name }) => name));
    expect(JSON.stringify([mcp, a2a])).not.toMatch(/@residence|mailto:/);
  });

  test("an address the Worker does not know leads to the guide and the site, HEAD has no body", async () => {
    const unknown = await get("/fr/contact/");
    expect(unknown.status).toBe(404);
    expect(await unknown.text()).toContain(`${AGENTS_URL}/auth.md`);
    expect((await get(CATALOGS.a2a, { method: "DELETE" })).status).toBe(405);
    const head = await get(CATALOGS.a2a, { method: "HEAD" });
    expect([head.status, await head.text()]).toEqual([200, ""]);
  });

  test("search engines are told to leave the copies out", async () => {
    for (const path of ["/auth.md", CATALOGS.mcp, "/.well-known/search?q=plage"]) expect([path, (await get(path)).headers.get("X-Robots-Tag")]).toEqual([path, "noindex"]);
  });
});

describe("MCP server", () => {
  const rpc = async (method, params = {}, headers) => (await post("/mcp", { jsonrpc: "2.0", id: 1, method, params }, headers)).json();
  const meta = { _meta: { "io.modelcontextprotocol/protocolVersion": "2026-07-28", "io.modelcontextprotocol/clientCapabilities": {}, "io.modelcontextprotocol/clientInfo": { name: "test", version: "1" } } };

  test("a client of 2025 opens, lists and calls in plain JSON", async () => {
    const opened = await rpc("initialize", { protocolVersion: "2025-11-25", capabilities: {}, clientInfo: { name: "test", version: "1" } });
    expect(opened.result).toMatchObject({ protocolVersion: "2025-11-25", serverInfo: { name: "residence-oasis" } });
    const card = await (await get("/.well-known/mcp/server-card.json")).json();
    expect(card.capabilities).toEqual(opened.result.capabilities);
    expect((await post("/mcp", { jsonrpc: "2.0", method: "notifications/initialized" })).status).toBe(202);
    const { result: { tools } } = await rpc("tools/list");
    expect(tools.map(({ name }) => name)).toEqual(["search_site", "list_apartments", "estimate_stay"]);
    const { result } = await rpc("tools/call", { name: "list_apartments", arguments: { guests: 6, language: "en" } });
    expect(result.structuredContent.apartments.map(({ apartment }) => apartment)).toEqual(["f3-terrasse-7"]);
    expect(result.content[0].text).toContain("F3 Terrace N°7");
  });

  test("a client of 2026 needs no opening", async () => {
    const headers = { "MCP-Protocol-Version": "2026-07-28", "Mcp-Method": "tools/call", "Mcp-Name": "list_apartments" };
    const { result } = await rpc("tools/call", { name: "list_apartments", arguments: {}, ...meta }, headers);
    expect(result.structuredContent.apartments).toHaveLength(2);
  });

  test("a wrong question is explained to the agent", async () => {
    const { result } = await rpc("tools/call", { name: "estimate_stay", arguments: { arrival: "tomorrow", departure: "2099-02-01" } });
    expect(result.isError).toBe(true);
    expect(result.content[0].text).toContain("YYYY-MM-DD");
    const unknownField = await rpc("tools/call", { name: "list_apartments", arguments: { email: "x" } });
    expect(JSON.stringify(unknownField)).toContain("email");
  });

  test("refuses pages of other sites and large bodies", async () => {
    expect((await post("/mcp", {}, { Origin: "https://evil.example" })).status).toBe(403);
    expect((await post("/a2a", {}, { Origin: "null" })).status).toBe(403);
    expect((await post("/mcp", "x".repeat(33 * 1024))).status).toBe(413);
  });

  test("a browser lets the pages of the site call it, and no other page", async () => {
    const ask = (origin) => get("/mcp", { method: "OPTIONS", headers: { Origin: origin, "Access-Control-Request-Method": "POST", "Access-Control-Request-Headers": "content-type" } });
    const allowed = await ask(SITE_URL);
    expect([allowed.status, allowed.headers.get("Access-Control-Allow-Origin"), allowed.headers.get("Access-Control-Allow-Headers")]).toEqual([204, SITE_URL, "Content-Type"]);
    const refused = await ask("https://evil.example");
    expect([refused.status, refused.headers.get("Access-Control-Allow-Origin")]).toEqual([403, null]);
    const answer = await post("/mcp", { jsonrpc: "2.0", id: 1, method: "tools/list" }, { Origin: SITE_URL });
    expect([answer.status, answer.headers.get("Access-Control-Allow-Origin")]).toEqual([200, SITE_URL]);
  });

  test("stops reading a body of unknown length once it is too large", async () => {
    let sent = 0;
    const body = new ReadableStream({ pull(controller) { if (++sent > 100) controller.close(); else controller.enqueue(new Uint8Array(16 * 1024)); } });
    const response = await get("/a2a", { method: "POST", body, duplex: "half" });
    expect(response.status).toBe(413);
    expect(sent).toBeLessThan(10);
  });

  test("offers no event stream, which would stay open with nothing to say", async () => {
    for (const method of ["GET", "DELETE"]) {
      const response = await get("/mcp", { method, headers: { Accept: "text/event-stream" } });
      expect([response.status, response.headers.get("Allow")]).toEqual([405, "POST"]);
    }
  });
});

describe("A2A agent", () => {
  const V1 = { "A2A-Version": "1.0" };
  const send = async (parts, extra = {}, headers = V1) =>
    (await post("/a2a", { jsonrpc: "2.0", id: "q", method: "SendMessage", params: { message: { role: "ROLE_USER", messageId: "m", parts, ...extra } } }, headers)).json();
  const code = async (body, headers = V1) => (await (await post("/a2a", body, headers)).json()).error?.code;

  test("answers a question with a message and keeps its context", async () => {
    const { id, result: { message } } = await send([{ text: "Which apartments take 6 people?" }], { contextId: "c" });
    expect(id).toBe("q");
    expect(message).toMatchObject({ role: "ROLE_AGENT", contextId: "c" });
    expect(message.parts[1].data.apartments).toHaveLength(1);
  });

  test("a data part names its skill", async () => {
    const { result } = await send([{ data: { skill: "search-site", arguments: { query: "beaches" } } }]);
    expect(result.message.parts[0].text).toContain("/en/attractions/");
    const unknown = await send([{ data: { skill: "toString" } }]);
    expect(unknown.result.message.parts[0].text).toContain("Unknown skill");
  });

  test("fixed rules choose the tool", () => {
    const slugs = ["studio-deluxe-1"];
    expect(chooseTool("studio-deluxe-1 from 2027-07-10 to 2027-07-17, 4 guests", slugs)).toEqual(["estimate_stay", { arrival: "2027-07-10", departure: "2027-07-17", guests: 4, apartment: "studio-deluxe-1" }]);
    expect(chooseTool("Quels appartements ?", slugs)).toEqual(["list_apartments", {}]);
    expect(chooseTool("ما هي أسعار الشقق", slugs)[0]).toBe("list_apartments");
    expect(chooseTool("Is Jeanne d'Arc beach far?", slugs)[0]).toBe("search_site");
  });

  test("refuses what it does not do, with the codes of the specification", async () => {
    const call = (method, params = {}) => ({ jsonrpc: "2.0", id: 1, method, params });
    expect(await code("{")).toBe(-32700);
    expect(await code([])).toBe(-32600);
    expect(await code(call("SendMessage"), {})).toBe(-32009);
    expect(await code(call("SendMessage"))).toBe(-32602);
    expect(await code(call("GetTask", { id: "1" }))).toBe(-32000);
    expect((await send([{ text: "beaches" }], { taskId: "1" })).error.code).toBe(-32001);
    // The card declares neither streaming nor an extended card nor notifications.
    for (const method of ["SendStreamingMessage", "SubscribeToTask", "GetExtendedAgentCard"]) expect(await code(call(method))).toBe(-32004);
    expect(await code(call("CreateTaskPushNotificationConfig"))).toBe(-32003);
    expect(await code(call("constructor"))).toBe(-32601);
    expect((await send([{ url: "https://example.test/x.pdf" }])).error.code).toBe(-32005);
    expect((await get("/a2a")).status).toBe(405);
  });

  test("its own errors say their reason, those of JSON-RPC do not need one", async () => {
    const { error } = await send([{ text: "x" }], {}, {});
    expect(error.data).toEqual([{ "@type": "type.googleapis.com/google.rpc.ErrorInfo", reason: "VERSION_NOT_SUPPORTED", domain: "a2a-protocol.org" }]);
    expect((await (await post("/a2a", "{", V1)).json()).error.data).toBeUndefined();
  });

  test("a text that is not text is left out", async () => {
    const { result } = await send([{ data: {}, text: { toString: 1, valueOf: 1 } }, { text: "beaches" }]);
    expect(result.message.parts[0].text).toContain("/en/attractions/");
  });
});
