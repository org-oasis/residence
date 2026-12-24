import type { Page } from "@playwright/test";
import { AGENTS_URL } from "../../src/lib/site-url";
import { expect, test } from "./fixtures";

type Tool = { name: string; title: string; description: string; inputSchema: { type: string }; outputSchema: { type: string }; annotations: { readOnlyHint: boolean }; execute: (input: object, options?: object) => Promise<unknown> };
type Offered = { tools: Map<string, Tool>; calls: number };
type WithOffered = typeof window & { offered: Offered };

const NAMES = ["search_site", "list_apartments", "estimate_stay"];

/** A browser with the API: `spec` is the one of the specification, `chrome` the one Chrome has today. */
async function addApi(page: Page, kind: "spec" | "chrome") {
  await page.addInitScript((kind) => {
    const offered: Offered = { tools: new Map(), calls: 0 };
    const registerTool = async (tool: Tool & { naturalLanguageProperties?: object }, { signal }: { signal?: AbortSignal } = {}) => {
      if (offered.tools.has(tool.name)) throw new DOMException("Taken", "InvalidStateError");
      offered.calls += 1;
      offered.tools.set(tool.name, { ...tool, ...tool.naturalLanguageProperties });
      signal?.addEventListener("abort", () => offered.tools.delete(tool.name));
    };
    Object.assign(window, { offered });
    if (kind === "spec") Object.defineProperty(window, "toolManager", { value: { registerTool }, configurable: true });
    else Object.defineProperty(document, "modelContext", { value: { registerTool }, configurable: true });
  }, kind);
}

const offeredNames = (page: Page) => page.evaluate(() => [...(window as WithOffered).offered.tools.keys()]);
const run = (page: Page, name: string, input: object) =>
  page.evaluate(([name, input]) => (window as WithOffered).offered.tools.get(name)!.execute(input), [name, input] as const);

for (const kind of ["spec", "chrome"] as const) {
  test(`a browser with the ${kind} API gets the tools of the MCP server, once for the whole visit`, async ({ page }) => {
    await addApi(page, kind);
    await page.goto("/en/");
    await expect.poll(() => offeredNames(page)).toEqual(NAMES);
    const tools = await page.evaluate(() => [...(window as WithOffered).offered.tools.values()].map((tool) => ({ ...tool, execute: null })));
    for (const tool of tools) {
      expect(tool).toMatchObject({ title: expect.any(String), inputSchema: { type: "object" }, outputSchema: { type: "object" }, annotations: { readOnlyHint: true } });
      expect(tool.description.length).toBeGreaterThan(40);
    }
    await page.locator('header a[hreflang="fr"]').click();
    await expect(page).toHaveURL(/\/fr\/$/);
    expect(await offeredNames(page)).toEqual(NAMES);
    expect(await page.evaluate(() => (window as WithOffered).offered.calls)).toBe(NAMES.length);
  });
}

test("a tool asks the MCP server and gives its answer, or says what went wrong", async ({ page }) => {
  await addApi(page, "chrome");
  let answer: object = { json: { jsonrpc: "2.0", id: 1, result: { content: [{ type: "text", text: "2 nights" }], structuredContent: { nights: 2 } } } };
  let asked: unknown;
  await page.route(`${AGENTS_URL}/mcp`, (route) => {
    asked = route.request().postDataJSON();
    return route.fulfill({ ...answer, headers: { "Access-Control-Allow-Origin": "*" } });
  });
  await page.goto("/fr/");
  await expect.poll(() => offeredNames(page)).toEqual(NAMES);

  const stay = { arrival: "2027-07-10", departure: "2027-07-12" };
  expect(await run(page, "estimate_stay", stay)).toEqual({ text: "2 nights", data: { nights: 2 } });
  expect(asked).toMatchObject({ method: "tools/call", params: { name: "estimate_stay", arguments: stay } });

  answer = { json: { jsonrpc: "2.0", id: 1, result: { content: [{ type: "text", text: "departure must be after arrival" }], isError: true } } };
  expect(await run(page, "estimate_stay", stay)).toEqual({ text: "departure must be after arrival", failed: true });
  for (const down of [{ status: 405, body: "<html></html>" }, { status: 200, body: "<html></html>" }, { json: { jsonrpc: "2.0", id: 1, error: { code: -32603, message: "x" } } }]) {
    answer = down;
    expect(await run(page, "search_site", { query: "plage" })).toEqual({ text: expect.stringContaining("/contact/"), failed: true });
  }
  await page.route(`${AGENTS_URL}/mcp`, (route) => route.abort("timedout"));
  expect(await run(page, "search_site", { query: "plage" })).toEqual({ text: expect.stringContaining("/contact/"), failed: true });
});

test("a tool says so when the MCP server does not answer in time", async ({ page }) => {
  await addApi(page, "chrome");
  // Ten times faster than for a visitor.
  await page.addInitScript(() => {
    const timeout = AbortSignal.timeout.bind(AbortSignal);
    AbortSignal.timeout = (ms) => timeout(ms / 10);
  });
  await page.route(`${AGENTS_URL}/mcp`, () => {});
  await page.goto("/fr/");
  await expect.poll(() => offeredNames(page)).toEqual(NAMES);
  expect(await run(page, "search_site", { query: "plage" })).toEqual({ text: expect.stringContaining("/contact/"), failed: true });
});

test("a browser without the API loads nothing for it", async ({ page }) => {
  const errors: string[] = [];
  const scripts: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("request", (request) => { if (request.resourceType() === "script") scripts.push(request.url()); });
  await page.goto("/fr/", { waitUntil: "networkidle" });
  expect(scripts.filter((url) => url.includes("agent-tools"))).toEqual([]);
  expect(errors).toEqual([]);
});
