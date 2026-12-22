#!/usr/bin/env node
import { execFileSync } from "node:child_process";
import { writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { allApartments } from "../src/data/appData.ts";
import { BLOG_ARTICLES } from "../src/lib/blog-data.generated.ts";
import { getBlogIndexPaths } from "../src/lib/blog-pagination.ts";
import { LOCALES } from "../src/lib/locales.ts";
import { SITE_URL as HOSTNAME } from "../src/lib/site-url.ts";

const ROOT = resolve(import.meta.dirname, "..");
const STATIC_PATHS = ["", "/apartments", "/attractions", "/gallery", "/contact", "/reglement"];
const LEGAL_SLUGS = ["mentions-legales", "confidentialite", "conditions"];
const LEGAL_PATHS = LEGAL_SLUGS.map((s) => `/legal/${s}`);
const APT_PATHS = allApartments.map((a) => `/apartments/${a.slug}`);

// Source files behind each localized route, used to date its <lastmod>.
// Every localized page also depends on its locale dictionary, so it is added
// on top of the route-specific sources below.
const PAGE_SOURCES = {
  "": ["src/pages/Index.tsx", "src/data/appData.ts", "src/data/pricing.ts", "src/lib/jsonld.ts"],
  "/apartments": ["src/pages/Apartments.tsx", "src/data/appData.ts", "src/data/pricing.ts"],
  "/attractions": ["src/pages/Attractions.tsx", "src/data/beaches.ts", "src/components/beaches/BeachCard.tsx", "src/components/beaches/CoastMap.tsx"],
  "/gallery": ["src/pages/Gallery.tsx", "src/data/appData.ts"],
  "/contact": ["src/pages/Contact.tsx", "src/data/appData.ts"],
  "/reglement": ["src/pages/Reglement.tsx"],
};
const APT_DETAIL_SOURCES = [
  "src/pages/ApartmentDetail.tsx",
  "src/data/appData.ts",
  "src/data/pricing.ts",
  "src/lib/jsonld.ts",
];
const LEGAL_SOURCES = ["src/pages/Legal.tsx"];

/**
 * Last commit date per tracked file, newest first from a single `git log` pass
 * (one `git log -1` per file would mean ~200 process spawns per build).
 * Returns an empty map when Git history is unavailable or shallow.
 */
function lastCommitDates() {
  const dates = new Map();
  let log;
  try {
    const shallow = execFileSync("git", ["rev-parse", "--is-shallow-repository"], {
      cwd: ROOT, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"],
    });
    if (shallow.trim() === "true") return dates;
    log = execFileSync(
      "git",
      ["log", "--pretty=format:%x00%cI", "--name-only", "--no-renames", "--", "src"],
      { cwd: ROOT, encoding: "utf8", maxBuffer: 256 * 1024 * 1024, stdio: ["ignore", "pipe", "ignore"] },
    );
  } catch {
    return dates;
  }
  let commitDate = null;
  for (const line of log.split("\n")) {
    if (line.startsWith("\0")) {
      commitDate = new Date(line.slice(1).trim()).toISOString();
    } else if (line && commitDate && !dates.has(line)) {
      // First hit wins: git log walks from the newest commit down.
      dates.set(line, commitDate);
    }
  }
  return dates;
}

const COMMIT_DATES = lastCommitDates();
const HOME_COMPONENT_SOURCES = [...COMMIT_DATES.keys()]
  .filter((file) => file.startsWith("src/components/home/"));

/** Use the latest known source date. The date need not advance on a rebuild. */
function lastmodFor(sources, contentDate) {
  const known = [contentDate, ...sources.map((file) => COMMIT_DATES.get(file))].filter(Boolean);
  return known.sort().at(-1);
}

const baseLocalized = LOCALES.flatMap((lang) => {
  const shared = [`src/locales/${lang}.ts`, `src/locales/kit.${lang}.ts`, "src/lib/seo.ts"];
  return [
    ...STATIC_PATHS.map((p) => ({
      path: `/${lang}${p}`,
      sources: [
        ...PAGE_SOURCES[p],
        ...(p === "" ? HOME_COMPONENT_SOURCES : []),
        ...(p === "/attractions" ? [`src/locales/beaches.${lang}.ts`, `src/locales/beaches-page.${lang}.ts`] : []),
        ...shared,
      ],
    })),
    ...APT_PATHS.map((p) => ({
      path: `/${lang}${p}`,
      sources: [...APT_DETAIL_SOURCES, ...shared],
    })),
    ...LEGAL_PATHS.map((p) => ({
      path: `/${lang}${p}`,
      sources: [...LEGAL_SOURCES, ...shared],
    })),
  ];
});
// Each article has its own markdown source, so its <lastmod> is exact.
const blogPaths = BLOG_ARTICLES.map((a) => ({
  lang: a.lang,
  path: `/${a.lang}/blog/${a.slug}`,
  sources: [`src/content/blog/${a.slug}/${a.lang}.md`],
  contentDate: a.dateModified || a.datePublished || undefined,
}));
const blogIndexPaths = getBlogIndexPaths(BLOG_ARTICLES);
const blogIndexes = LOCALES.flatMap((lang) => {
  const articles = blogPaths.filter((article) => article.lang === lang);
  // A new article can shift entries on every catalog page in this language.
  const sources = [
    "src/routes/blog-index.tsx",
    "src/lib/blog-pagination.ts",
    `src/locales/${lang}.ts`,
    ...articles.flatMap((article) => article.sources),
  ];
  const contentDate = articles.map((article) => article.contentDate).filter(Boolean).sort().at(-1);
  return blogIndexPaths.filter((index) => index.lang === lang)
    .map(({ path }) => ({ path, sources, contentDate }));
});
const routes = [...baseLocalized, ...blogIndexes, ...blogPaths].map(({ path, sources, contentDate }) => ({
  path,
  lastmod: lastmodFor(sources, contentDate),
}));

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

const aiBotBlock = AI_BOTS.map((ua) => `User-agent: ${ua}\nAllow: /\n`).join("\n");

const robots = `User-agent: *
Allow: /

${aiBotBlock}
Sitemap: ${HOSTNAME}/sitemap.xml
`;

await writeFile(resolve(ROOT, "public/sitemap.xml"), sitemap);
await writeFile(resolve(ROOT, "public/robots.txt"), robots);

const dated = routes.filter(({ lastmod }) => lastmod).length;
console.log(
  `Generated public/sitemap.xml (${routes.length} URLs, ${dated} with content dates) and public/robots.txt`,
);
