// Verify the files that GitHub Pages will serve, without making network requests.
import { accessSync, readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { LOCALES } from "../src/lib/locales.ts";
import { SITE_URL } from "../src/lib/site-url.ts";
import { ANALYTICS_SCRIPT } from "../src/lib/web-analytics.ts";

const build = resolve(process.argv[2] ?? join(import.meta.dirname, "../build/client"));

function sitemapUrls(xml) {
  const urls = [];
  new HTMLRewriter().on("url > loc", {
    element() { urls.push(""); },
    text({ text }) { urls[urls.length - 1] += text; },
  }).transform(xml);
  return urls.map((url) => url.trim());
}

function inspectPage(html) {
  const page = { headings: 0, mains: 0, title: "", canonicals: [], alternates: [], meta: new Map(), links: [], ids: new Set() };
  new HTMLRewriter()
    .on("html", { element(element) {
      page.lang = element.getAttribute("lang");
      page.dir = element.getAttribute("dir");
    } })
    .on("h1", { element() { page.headings++; } })
    .on("main#main-content", { element() { page.mains++; } })
    .on("title", { text({ text }) { page.title += text; } })
    .on("meta[content]", { element(element) {
      page.meta.set(element.getAttribute("name") ?? element.getAttribute("property"), element.getAttribute("content"));
    } })
    .on("link[rel='canonical']", { element(element) { page.canonicals.push(element.getAttribute("href")); } })
    .on("link[rel='alternate'][hreflang]", { element(element) {
      page.alternates.push([element.getAttribute("hreflang"), element.getAttribute("href")]);
    } })
    .on("a[href], link[href]", { element(element) {
      page.links.push(element.getAttribute("href"));
    } })
    .on("img[src], iframe[src], script[src], source[src]", { element(element) {
      page.links.push(element.getAttribute("src"));
    } })
    .on("[id]", { element(element) { page.ids.add(element.getAttribute("id")); } })
    .on("[srcset], link[imagesrcset]", { element(element) {
      const source = element.getAttribute("srcset") ?? element.getAttribute("imagesrcset");
      if (!source || source.startsWith("data:")) return;
      for (const candidate of source.split(",")) page.links.push(candidate.trim().split(/\s+/, 1)[0]);
    } })
    .transform(html);
  return page;
}

const files = new Set(readdirSync(build, { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile())
  .map((entry) => join(entry.parentPath, entry.name).slice(build.length + 1).replaceAll("\\", "/")));
const sitemap = sitemapUrls(readFileSync(join(build, "sitemap.xml"), "utf8"));
const paths = new Set();
const issues = new Set();
function fail(path, reason) { issues.add(`${path} — ${reason}`); }

for (const location of sitemap) {
  const url = URL.parse(location);
  if (!url || url.origin !== SITE_URL || url.href !== `${SITE_URL}${url.pathname}` || !url.pathname.endsWith("/")) {
    fail("sitemap.xml", `invalid canonical URL: ${location}`);
  } else if (paths.has(url.pathname)) {
    fail("sitemap.xml", `duplicate page ${url.pathname}`);
  } else {
    paths.add(url.pathname);
  }
}
if (!paths.size) fail("sitemap.xml", "no canonical URLs");

function verifyReferences(page, path) {
  const references = new Set([...page.links, page.meta.get("og:image"), page.meta.get("twitter:image")]);
  for (const reference of references) {
    if (!reference || reference.startsWith("#")) continue;
    const url = URL.parse(reference, `${SITE_URL}${path}`);
    if (url?.origin !== SITE_URL) continue;
    const filename = decodeURIComponent(url.pathname.slice(1));
    if (!files.has(filename) && !files.has(`${filename.replace(/\/$/, "")}/index.html`) && filename !== "") {
      fail(path, `missing local file ${url.pathname}`);
    }
  }
}

for (const path of ["/", ...paths]) {
  const file = `${path.slice(1)}index.html`;
  if (!files.has(file)) {
    fail(path, `missing ${file}`);
    continue;
  }

  const page = inspectPage(readFileSync(join(build, file), "utf8"));
  const canonical = path === "/" ? "/fr/" : path;
  const [, lang, ...segments] = canonical.split("/");
  if (!LOCALES.includes(lang) || page.lang !== lang || page.dir !== (lang === "ar" ? "rtl" : "ltr")) {
    fail(path, "incorrect HTML language or reading direction");
  }
  if (page.headings !== 1 || page.mains !== 1 || !page.links.includes("#main-content") || !page.ids.has("main-content")) {
    fail(path, "expected one H1 and a skip link to the main landmark");
  }
  if (!page.title.trim() || !page.meta.get("description")?.trim() || !page.meta.get("og:image")) {
    fail(path, "missing title, description, or social image");
  }
  if (page.meta.get("robots")?.includes("noindex")) fail(path, "listed page is noindex");
  if (page.canonicals.length !== 1 || page.canonicals[0] !== `${SITE_URL}${canonical}`
    || page.meta.get("og:url") !== `${SITE_URL}${canonical}`) fail(path, "canonical and Open Graph URL do not match");

  const alternate = new Map(page.alternates);
  for (const locale of [...LOCALES, "x-default"]) {
    const target = `/${locale === "x-default" ? "fr" : locale}/${segments.join("/")}`;
    if (!paths.has(target) || alternate.get(locale) !== `${SITE_URL}${target}`) {
      fail(path, `missing or invalid ${locale} language alternate`);
    }
  }
  if (page.alternates.length !== LOCALES.length + 1) fail(path, "duplicate or unexpected language alternates");
  if (!files.has(`${path.slice(1)}index.md`)) fail(path, "missing index.md");
  if (path !== "/" && !files.has(`${path.slice(1, -1)}.md`)) fail(path, "missing sibling Markdown file");
  const [section, slug] = segments;
  const hasLoader = path !== "/" && (
    !section || ["attractions", "restaurants", "blog"].includes(section) || (section === "apartments" && slug)
  );
  if (hasLoader && !files.has(`${path.slice(1)}_.data`)) {
    fail(path, "missing React Router data file for client navigation");
  }
  if (!page.links.includes(ANALYTICS_SCRIPT)) fail(path, "missing the visit statistics script");
  verifyReferences(page, path);
}

for (const entry of files) {
  // The upload takes hidden files because of the catalogs (.github/workflows).
  if (/(?:^|\/)\./.test(entry) && !entry.startsWith(".well-known/")) fail(entry, "hidden file would be published");
  if (entry !== "index.html" && entry.endsWith("/index.html") && !paths.has(`/${entry.slice(0, -"index.html".length)}`)) {
    fail(entry, "prerendered page missing from sitemap");
  }
}

if (!/^User-agent: Googlebot$[^]*^Disallow: \/\*\.md\$$/m.test(readFileSync(join(build, "robots.txt"), "utf8"))) {
  fail("robots.txt", "search engines may list the Markdown copies");
}
accessSync(join(build, "llms.txt"));
accessSync(join(build, "auth.md"));
accessSync(join(build, "llms-full.txt"));
const agentPages = new Set(JSON.parse(readFileSync(join(build, "agents.json"), "utf8")).pages.map(({ path }) => path));
for (const path of paths) if (!agentPages.has(path)) fail(path, "missing from agents.json");
if (issues.size) {
  console.error([...issues].slice(0, 30).join("\n"));
  if (issues.size > 30) console.error(`… ${issues.size - 30} more issues`);
  process.exitCode = 1;
} else {
  console.log(`Verified ${paths.size} sitemap pages and the root page, including metadata, local links, Markdown and route data.`);
}
