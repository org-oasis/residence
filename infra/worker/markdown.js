/**
 * Pages in the version that the visitor asks for. The build writes a Markdown
 * copy of every page next to it: a request for /fr/blog/x/ with
 * `Accept: text/markdown` gets /fr/blog/x.md under the page's own address.
 * GitHub Pages calls these copies text/plain, so their type is corrected too.
 */
import { CONTENT_SIGNAL } from "../../src/lib/content-signal.ts";

const MARKDOWN_TYPE = "text/markdown; charset=utf-8";
const HTTP_QUALITY_VALUE = /^(?:0(?:\.\d{0,3})?|1(?:\.0{0,3})?)$/;

/** The .md twin the build emits for a page URL. "/a/b/" -> "/a/b.md" */
function markdownPathFor(pathname) {
  // Not /\/+$/: its cost grows with the square of a long run of slashes.
  let end = pathname.length;
  while (pathname[end - 1] === "/") end -= 1;
  return `${pathname.slice(0, end) || "/index"}.md`;
}

function wantsMarkdown(request) {
  const entries = (request.headers.get("Accept") ?? "").split(",").map((entry, order) => {
    const [type, ...parameters] = entry.trim().toLowerCase().split(";");
    const quality = parameters.find((parameter) => /^\s*q\s*=/.test(parameter));
    const value = quality?.slice(quality.indexOf("=") + 1).trim() ?? "1";
    const weight = HTTP_QUALITY_VALUE.test(value) ? Number(value) : 0;
    return { type: type.trim(), order, weight };
  });
  const preference = (type) => entries.find((entry) => entry.type === type);
  // Wildcards can express an HTML preference, but markdown requires opt-in.
  const markdown = preference("text/markdown");
  if (!markdown?.weight) return false;
  const html = preference("text/html") ?? preference("text/*") ?? preference("*/*");
  if (!html) return true;
  if (markdown.weight !== html.weight) return markdown.weight > html.weight;
  return html.type !== "text/html" || markdown.order < html.order;
}

/** The page that a .md address copies. "/a/b.md" and "/a/b/index.md" -> "/a/b/" */
const pagePathFor = (pathname) => pathname.replace(/(?:\/index)?\.md$/, "/");

/** Always say that the response varies, so caches stay correct, and where the rest is. */
function withAgentHeaders(response, links, contentType) {
  const headers = new Headers(response.headers);
  const vary = headers.get("Vary")?.toLowerCase().split(",").map((field) => field.trim()) ?? [];
  if (!vary.includes("*") && !vary.includes("accept")) headers.append("Vary", "Accept");
  if (contentType) {
    headers.set("Content-Type", contentType);
    headers.set("Content-Signal", CONTENT_SIGNAL);
  }
  if (response.ok) headers.append("Link", links);
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}

const isHtml = (response) => response.headers.get("Content-Type")?.toLowerCase().startsWith("text/html") ?? false;
const isMarkdownAsset = (response) => response.ok && !isHtml(response);

function markdownResponse(response, markdownPath, discoveryLinks) {
  const isMultipart = response.headers.get("Content-Type")?.toLowerCase().startsWith("multipart/");
  const links = `<${markdownPath}>; rel="alternate"; type="text/markdown", <${pagePathFor(markdownPath)}>; rel="canonical"; type="text/html", ${discoveryLinks}`;
  return withAgentHeaders(response, links, isMarkdownAsset(response) && !isMultipart ? MARKDOWN_TYPE : undefined);
}

/** Answers a GET or HEAD from the static site. `discoveryLinks` goes into the Link header of each page. */
export async function pageResponse(request, discoveryLinks) {
  const url = new URL(request.url);
  if (url.pathname.endsWith(".md")) return markdownResponse(await fetch(request), url.pathname, discoveryLinks);

  const markdownPath = markdownPathFor(url.pathname);
  if (wantsMarkdown(request)) {
    const twin = new URL(url);
    twin.pathname = markdownPath;
    const response = await fetch(new Request(twin, request));
    if (isMarkdownAsset(response) || response.status === 304) return markdownResponse(response, markdownPath, discoveryLinks);
  }

  const response = await fetch(request);
  if (!isHtml(response)) return response;
  return withAgentHeaders(response, `<${markdownPath}>; rel="alternate"; type="text/markdown", ${discoveryLinks}`);
}
