import { describe, expect, test } from "bun:test";

import { BEACH_GUIDES, HOME_GUIDES, RESTAURANT_GUIDES, TIER_GUIDES } from "../src/data/guides.ts";
import { loadGuides } from "../src/lib/blog.server.ts";
import { LOCALES } from "../src/lib/locales.ts";

const ALL_SLUGS = [...HOME_GUIDES, ...BEACH_GUIDES, ...RESTAURANT_GUIDES, ...Object.values(TIER_GUIDES).flat()];

describe("guides surfaced outside the blog", () => {
  for (const lang of LOCALES) {
    test(`${lang}: every listed guide exists, in the listed order`, () => {
      const cards = loadGuides(lang, ALL_SLUGS);
      expect(cards.map((card) => card.slug)).toEqual(ALL_SLUGS);
      for (const card of cards) {
        expect(card.title.length).toBeGreaterThan(0);
        expect(card.heroImage).toMatch(/^\/assets\/.+\.avif$/);
      }
    });
  }

  test("a card carries only what it shows", () => {
    const [card] = loadGuides("fr", [HOME_GUIDES[0]]);
    expect(Object.keys(card).sort()).toEqual(
      ["cluster", "heroImage", "readingMinutes", "slug", "title"],
    );
  });

  test("an unknown slug is skipped, never invented", () => {
    expect(loadGuides("en", ["no-such-guide"])).toEqual([]);
  });

  test("each apartment kind lists three different guides", () => {
    for (const slugs of Object.values(TIER_GUIDES)) {
      expect(new Set(slugs).size).toBe(3);
    }
  });
});

describe("article topics", () => {
  test("every topic spelling in the blog data has a label in each language", async () => {
    const { BLOG_ARTICLES } = await import("../src/lib/blog-data.generated.ts");
    const { clusterLabel, isKnownCluster } = await import("../src/lib/blog-clusters.ts");
    const unknown = [...new Set(BLOG_ARTICLES.map((article) => article.cluster))].filter((cluster) => !isKnownCluster(cluster));
    expect(unknown).toEqual([]);
    expect(clusterLabel("famille", "en")).toBe("Families");
    expect(clusterLabel("plages", "ar")).toBe("الشواطئ");
    expect(clusterLabel("pricing", "fr")).toBe("Tarifs");
  });
});
