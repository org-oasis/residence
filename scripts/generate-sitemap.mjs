#!/usr/bin/env node
import { writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { CONTENT_SIGNAL } from "../src/lib/content-signal.ts";
import { SITE_URL as HOSTNAME } from "../src/lib/site-url.ts";
import { sitemapRoutes } from "./sitemap-routes.mjs";

const ROOT = resolve(import.meta.dirname, "..");
const routes = sitemapRoutes();

// Always emit URLs with a trailing slash — matches the prerendered file layout
// (`<lang>/<path>/index.html`) and avoids the GitHub Pages 301 (no-slash → with-slash)
// that Search Console flags as "Erreur liée à des redirections".
const withTrailingSlash = (path) => (path.endsWith("/") ? path : `${path}/`);

const urlset = routes
  .map(
    ({ path, lastmod }) => `  <url>
    <loc>${HOSTNAME}${withTrailingSlash(path)}</loc>${lastmod ? `\n    <lastmod>${lastmod}</lastmod>` : ""}
  </url>`,
  )
  .join("\n");

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlset}
</urlset>
`;

// Explicit allowlist for AI / LLM crawlers — required signal for AI-visibility
// audits (RoastMyUrl, AI Overview readiness). Implicit `User-agent: * Allow: /`
// is not enough: auditors look for per-agent entries.
const AI_BOTS = [
  "GPTBot",
  "ChatGPT-User",
  "OAI-SearchBot",
  "ClaudeBot",
  "Claude-Web",
  "anthropic-ai",
  "Google-Extended",
  "PerplexityBot",
  "Perplexity-User",
  "CCBot",
  "cohere-ai",
  "Applebot",
  "Applebot-Extended",
  "meta-externalagent",
  "Bytespider",
  "DuckAssistBot",
  "YouBot",
  "Diffbot",
  "Amazonbot",
];

// Search engines that would list the Markdown copies next to the pages they
// repeat. GitHub Pages cannot send them a noindex header.
const SEARCH_BOTS = ["Googlebot", "Bingbot"];

// A crawler reads only the group that names it, so the content policy has to
// stand in each one.
const group = (agents, rules) => [...agents.map((ua) => `User-agent: ${ua}`), `Content-Signal: ${CONTENT_SIGNAL}`, ...rules].join("\n");

const robots = `${group(["*", ...AI_BOTS], ["Allow: /"])}

${group(SEARCH_BOTS, ["Allow: /", "Disallow: /*.md$"])}

Sitemap: ${HOSTNAME}/sitemap.xml
`;

await writeFile(resolve(ROOT, "public/sitemap.xml"), sitemap);
await writeFile(resolve(ROOT, "public/robots.txt"), robots);

const dated = routes.filter(({ lastmod }) => lastmod).length;
console.log(
  `Generated public/sitemap.xml (${routes.length} URLs, ${dated} with content dates) and public/robots.txt`,
);
