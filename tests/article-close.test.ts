import { describe, expect, test } from "bun:test";

import { apartmentsForArticle } from "../src/data/article-apartments.ts";
import { allApartments } from "../src/data/appData.ts";
import { BLOG_ARTICLES } from "../src/lib/blog-data.generated.ts";
import { formatArticleDate, relatedGuides } from "../src/lib/blog.server.ts";
import { clusterLabel } from "../src/lib/blog-clusters.ts";

const FRENCH = BLOG_ARTICLES.filter((article) => article.lang === "fr");
const ids = (slug: string) => apartmentsForArticle(slug).map((apartment) => apartment.id);

describe("the two apartments at the end of an article", () => {
  test("the topic decides", () => {
    expect(ids("appartement-jacuzzi-skikda")[0]).toBe("3");
    expect(ids("appartement-solo-skikda")[0]).toBe("1");
    expect(ids("louer-plusieurs-appartements-groupe-skikda")[0]).toBe("7");
  });

  test("every article shows two different apartments, always the same ones", () => {
    for (const { slug } of FRENCH) {
      const shown = ids(slug);
      expect(new Set(shown).size).toBe(2);
      expect(ids(slug)).toEqual(shown);
    }
  });

  test("across the blog, each of the seven apartments gets links", () => {
    const linked = new Set(FRENCH.flatMap(({ slug }) => ids(slug)));
    expect([...linked].sort()).toEqual(allApartments.map((apartment) => apartment.id).sort());
  });
});

describe("the guides at the end of an article", () => {
  test("three others on the same topic, in the same language", () => {
    for (const lang of ["fr", "en", "ar"] as const) {
      for (const article of BLOG_ARTICLES.filter((entry) => entry.lang === lang)) {
        const guides = relatedGuides(lang, article.slug);
        expect(guides).toHaveLength(3);
        expect(guides.map((guide) => guide.slug)).not.toContain(article.slug);
        for (const guide of guides) expect(clusterLabel(guide.cluster, "fr")).toBe(clusterLabel(article.cluster, "fr"));
      }
    }
  });

  test("no article is left without a link from its topic", () => {
    const linked = new Set(FRENCH.flatMap(({ slug }) => relatedGuides("fr", slug).map((guide) => guide.slug)));
    expect(FRENCH.filter(({ slug }) => !linked.has(slug))).toEqual([]);
  });
});

describe("article dates", () => {
  test("are written in words, with Algerian month names in Arabic", () => {
    expect(formatArticleDate("2026-07-03", "fr")).toBe("3 juillet 2026");
    expect(formatArticleDate("2026-07-03", "en")).toBe("3 July 2026");
    expect(formatArticleDate("2026-07-03", "ar")).toBe("3 جويلية 2026");
  });
});
