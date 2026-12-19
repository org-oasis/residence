import { describe, expect, test } from "bun:test";
import { BLOG_ARTICLES } from "../src/lib/blog-data.generated.ts";
import { getBlogIndexPaths, getBlogPage } from "../src/lib/blog-pagination.ts";

describe("blog pagination", () => {
  for (const lang of ["fr", "en", "ar"]) {
    test(`every ${lang} article is reachable once from its static index pages`, () => {
      const paths = getBlogIndexPaths(BLOG_ARTICLES).filter((route) => route.lang === lang);
      const expected = BLOG_ARTICLES.filter((article) => article.lang === lang);
      expect(paths).toHaveLength(Math.ceil(expected.length / 12));
      expect(paths[0].path).toBe(`/${lang}/blog`);

      const seen = paths.flatMap(({ path }, index) => {
        const page = index + 1;
        expect(path).toBe(page === 1 ? `/${lang}/blog` : `/${lang}/blog/page/${page}`);
        const result = getBlogPage(BLOG_ARTICLES, lang, page === 1 ? undefined : String(page));
        expect(result.page).toBe(page);
        expect(result.pageCount).toBe(paths.length);
        expect(result.articles.length).toBeLessThanOrEqual(12);
        return result.articles;
      });

      expect(seen.map(({ slug }) => slug).sort()).toEqual(expected.map(({ slug }) => slug).sort());
      expect(seen.map(({ datePublished }) => datePublished)).toEqual(
        expected.map(({ datePublished }) => datePublished).sort().reverse(),
      );
      expect(seen.at(0)).not.toHaveProperty("sourceHash");
      expect(seen.at(0)).not.toHaveProperty("keywords");
    });
  }

  test("rejects malformed and out of range page URLs", () => {
    const invalid = ["0", "-1", "2.0", "02", "2e0", "2abc", "2\n", "9999999999999999"];
    for (const page of invalid) expect(getBlogPage(BLOG_ARTICLES, "en", page)).toBeNull();
    const count = getBlogIndexPaths(BLOG_ARTICLES).filter(({ lang }) => lang === "en").length;
    expect(getBlogPage(BLOG_ARTICLES, "en", String(count + 1))).toBeNull();
  });

  test("retains an empty first page when a language has no articles", () => {
    expect(getBlogIndexPaths([])).toEqual(
      ["fr", "en", "ar"].map((lang) => ({ lang, path: `/${lang}/blog` })),
    );
    expect(getBlogPage([], "en")).toEqual({ articles: [], page: 1, pageCount: 1 });
    expect(getBlogPage([], "en", "2")).toBeNull();
  });
});
