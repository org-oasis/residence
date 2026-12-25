import { allApartments } from "../src/data/appData.ts";
import { BLOG_ARTICLES } from "../src/lib/blog-data.generated.ts";
import { getBlogIndexPaths } from "../src/lib/blog-pagination.ts";
import { LOCALES } from "../src/lib/locales.ts";

const STATIC_PATHS = [
  "",
  "/apartments",
  "/attractions",
  "/restaurants",
  "/gallery",
  "/contact",
  "/reglement",
  "/a-propos",
  ...allApartments.map(({ slug }) => `/apartments/${slug}`),
  "/legal/mentions-legales",
  "/legal/confidentialite",
  "/legal/conditions",
];

/** The day the list last gained an article, in one language. */
function newestArticleDate(lang) {
  return BLOG_ARTICLES.filter((article) => article.lang === lang)
    .map(({ datePublished }) => datePublished)
    .sort()
    .at(-1);
}

/**
 * Canonical paths for prerendering, the sitemap and agents.json. Only the blog
 * tracks content dates. Using the build date would make lastmod unreliable.
 */
export function sitemapRoutes() {
  const pages = LOCALES.flatMap((lang) => STATIC_PATHS.map((path) => ({ path: `/${lang}${path}/` })));
  const newest = new Map(LOCALES.map((lang) => [lang, newestArticleDate(lang)]));
  const lists = getBlogIndexPaths(BLOG_ARTICLES).map(({ lang, path }) => ({ path: `${path}/`, lastmod: newest.get(lang) }));
  const articles = BLOG_ARTICLES.map(({ lang, slug, dateModified, datePublished }) => ({
    path: `/${lang}/blog/${slug}/`,
    lastmod: dateModified || datePublished,
  }));
  return [...pages, ...lists, ...articles];
}
