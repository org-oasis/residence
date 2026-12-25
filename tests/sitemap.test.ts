import { describe, expect, test } from "bun:test";

import { sitemapRoutes } from "../scripts/sitemap-routes.mjs";
import { BLOG_ARTICLES } from "../src/lib/blog-data.generated.ts";

const routes: { path: string; lastmod?: string }[] = sitemapRoutes();
const lastmodOf = (path: string) => routes.find((route) => route.path === path)?.lastmod;

// Google uses <lastmod> only while it stays truthful: a date that moves with
// every build teaches it to ignore them all.
describe("sitemap dates", () => {
  test("an article carries the date its text last changed", () => {
    for (const { lang, slug, dateModified, datePublished } of BLOG_ARTICLES) {
      expect(lastmodOf(`/${lang}/blog/${slug}/`)).toBe(dateModified || datePublished);
    }
  });

  test("a blog list carries the date of its newest article", () => {
    const newest = BLOG_ARTICLES.filter(({ lang }) => lang === "fr")
      .map(({ datePublished }) => datePublished)
      .sort()
      .at(-1);
    expect(lastmodOf("/fr/blog/")).toBe(newest);
    expect(lastmodOf("/fr/blog/page/2/")).toBe(newest);
  });

  test("other pages have no known date, and give none", () => {
    for (const path of ["/fr/", "/en/apartments/", "/ar/attractions/", "/fr/restaurants/", "/fr/apartments/f2-jacuzzi-3/", "/fr/legal/conditions/", "/fr/a-propos/"]) {
      expect(routes.some((route) => route.path === path)).toBe(true);
      expect(lastmodOf(path)).toBeUndefined();
    }
  });

  test("each address appears once in its canonical, trailing-slash form", () => {
    for (const { path } of routes) expect(path).toMatch(/^\/(fr|en|ar)\/(?:[^/]+\/)*$/);
    expect(new Set(routes.map(({ path }) => path)).size).toBe(routes.length);
  });
});
