/**
 * Content negotiation for residence-oasis.com.
 *
 * The site is static on GitHub Pages, which serves one representation per URL
 * and cannot vary on a request header. Cloudflare already proxies the domain,
 * so the negotiation happens here instead.
 *
 * Two jobs:
 *   1. A request for /fr/blog/x/ carrying `Accept: text/markdown` is served the
 *      already-built /fr/blog/x.md twin.
 *   2. Any .md response gets `content-type: text/markdown`, because the origin
 *      labels them text/plain.
 *
 * Deploy:
 *   wrangler deploy                       (see wrangler.toml next to this file)
 *   Route: residence-oasis.com/*          zone: residence-oasis.com
 *
 * If this Worker is removed the site keeps working: agents fall back to the
 * .md URLs, which are plain static files and need no edge logic.
 */

const MARKDOWN_TYPE = "text/markdown; charset=utf-8";
const HTTP_QUALITY_VALUE = /^(?:0(?:\.\d{0,3})?|1(?:\.0{0,3})?)$/;

/** The .md twin the build emits for a page URL. "/a/b/" -> "/a/b.md" */
function markdownPathFor(pathname) {
  if (pathname.endsWith(".md")) return null;
  const trimmed = pathname.replace(/\/+$/, "");
  return `${trimmed || "/index"}.md`;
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

/** Always advertise that the response varies, so caches stay correct. */
function withVary(response, contentType) {
  const headers = new Headers(response.headers);
  const vary = headers.get("Vary")?.toLowerCase().split(",").map((field) => field.trim()) ?? [];
  if (!vary.includes("*") && !vary.includes("accept")) headers.append("Vary", "Accept");
  if (contentType) headers.set("content-type", contentType);
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}

function isMarkdownAsset(response) {
  return response.ok && !response.headers.get("Content-Type")?.toLowerCase().startsWith("text/html");
}

function markdownResponse(response) {
  const multipart = response.headers.get("Content-Type")?.toLowerCase().startsWith("multipart/");
  return withVary(response, isMarkdownAsset(response) && !multipart ? MARKDOWN_TYPE : undefined);
}

export default {
  async fetch(request) {
    const url = new URL(request.url);

    if (request.method !== "GET" && request.method !== "HEAD") {
      return fetch(request);
    }

    if (url.pathname.endsWith(".md")) {
      return markdownResponse(await fetch(request));
    }

    if (wantsMarkdown(request)) {
      const target = markdownPathFor(url.pathname);
      if (target) {
        const twin = new URL(url);
        twin.pathname = target;
        const response = await fetch(new Request(twin, request));
        if (isMarkdownAsset(response) || response.status === 304) return markdownResponse(response);
      }
    }

    return withVary(await fetch(request));
  },
};
