import { afterEach, expect, test } from "bun:test";
import worker from "../infra/cloudflare-markdown-worker.js";

const origin = "https://residence.example.test";
const originalFetch = globalThis.fetch;

afterEach(() => { globalThis.fetch = originalFetch; });

function mockOrigin({ markdownFound = true, vary = "Accept-Encoding" } = {}) {
  const paths = [];
  globalThis.fetch = async (request) => {
    const url = new URL(request.url);
    paths.push(url.pathname + url.search);
    const markdown = url.pathname.endsWith(".md");
    const found = !markdown || markdownFound;
    return new Response(request.method === "HEAD" ? null : found ? (markdown ? "# guide" : "<p>guide</p>") : "missing", {
      status: found ? 200 : 404,
      headers: { "Content-Type": markdown && found ? "text/plain" : "text/html", Vary: vary },
    });
  };
  return paths;
}

test.each([
  ["text/markdown;q=0, text/html", false],
  ["text/markdown;q=0.4, text/html;q=0.9", false],
  ["text/html;q=0.3, text/markdown;q=0.8", true],
  ["text/markdown;q=0.6, */*;q=0.9", false],
  ["*/*, text/markdown", true],
  ["TEXT/MARKDOWN", true],
  ["text/html, text/markdown", false],
  ["text/markdown, text/html", true],
  ["text/*", false],
])("honors the Accept header %s", async (accept, expectedMarkdown) => {
  const paths = mockOrigin();
  const response = await worker.fetch(new Request(`${origin}/en/blog/guide/?src=test`, { headers: { Accept: accept } }));
  expect(paths).toEqual([`/en/blog/guide${expectedMarkdown ? ".md" : "/"}?src=test`]);
  expect(response.headers.get("Content-Type")).toContain(expectedMarkdown ? "text/markdown" : "text/html");
});

test("preserves upstream Vary on both representations, adding Accept only once", async () => {
  mockOrigin({ vary: "Accept-Encoding, accept" });
  for (const accept of ["text/html", "text/markdown"]) {
    const response = await worker.fetch(new Request(`${origin}/en/blog/guide/`, { headers: { Accept: accept } }));
    expect(response.headers.get("Vary")?.toLowerCase().split(/,\s*/).sort()).toEqual(["accept", "accept-encoding"]);
  }
});

test("HEAD retains an empty body and honors existing Vary wildcard", async () => {
  mockOrigin({ vary: "*" });
  const response = await worker.fetch(new Request(`${origin}/`, { method: "HEAD", headers: { Accept: "text/markdown" } }));
  expect(response.headers.get("Vary")).toBe("*");
  expect(response.headers.get("Content-Type")).toContain("text/markdown");
  expect(await response.text()).toBe("");
});

test("unknown markdown twins fall back to HTML without relabeling a direct 404", async () => {
  const paths = mockOrigin({ markdownFound: false });
  const response = await worker.fetch(new Request(`${origin}/fr/blog/guide/`, { headers: { Accept: "text/markdown" } }));
  expect(response.headers.get("Content-Type")).toBe("text/html");
  expect(paths).toEqual(["/fr/blog/guide.md", "/fr/blog/guide/"]);
  const direct = await worker.fetch(new Request(`${origin}/fr/blog/guide.md`));
  expect(direct.status).toBe(404);
  expect(direct.headers.get("Content-Type")).toBe("text/html");
});

test("preserves a Markdown twin's conditional 304 response and validator", async () => {
  const paths = [];
  globalThis.fetch = async (request) => {
    paths.push(new URL(request.url).pathname);
    if (request.headers.get("If-None-Match") === '"markdown-v1"') {
      return new Response(null, { status: 304, headers: { ETag: '"markdown-v1"', Vary: "Accept-Encoding" } });
    }
    return new Response("<p>guide</p>", { headers: { "Content-Type": "text/html" } });
  };
  const response = await worker.fetch(new Request(`${origin}/en/blog/guide/`, {
    headers: { Accept: "text/markdown", "If-None-Match": '"markdown-v1"' },
  }));
  expect(paths).toEqual(["/en/blog/guide.md"]);
  expect(response.status).toBe(304);
  expect(response.headers.get("ETag")).toBe('"markdown-v1"');
  expect(response.headers.get("Vary")).toBe("Accept-Encoding, Accept");
});
