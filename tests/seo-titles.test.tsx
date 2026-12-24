import { describe, expect, test } from "bun:test";

import { allApartments } from "../src/data/appData.ts";
import { BLOG_ARTICLES } from "../src/lib/blog-data.generated.ts";
import { LOCALES, dictFor } from "../src/lib/i18n.ts";
import { articleTitle, fitTitle, TITLE_BUDGET } from "../src/lib/seo.ts";
import { meta as apartmentMeta } from "../src/pages/ApartmentDetail.tsx";

/** Longer Latin descriptions than this pass 920 px, where Google cuts them. */
const PAGE_DESCRIPTION_MAX = 148;
/** Blog articles keep the wider limit of WRITING.md. */
const ARTICLE_DESCRIPTION_MAX = 160;

type Descriptor = { title?: string; name?: string; content?: string };

function read(descriptors: unknown) {
  const list = descriptors as Descriptor[];
  return {
    title: list.find((d) => d.title)?.title ?? "",
    description: list.find((d) => d.name === "description")?.content ?? "",
  };
}

describe("fitTitle", () => {
  test("keeps the first suffix that fits the budget", () => {
    expect(fitTitle("Plage", ["| Blog Résidence Oasis", "| Résidence Oasis"])).toBe("Plage | Blog Résidence Oasis");
  });

  test("falls back to a shorter suffix, then to the bare title", () => {
    const mid = "x".repeat(TITLE_BUDGET - 18);
    expect(fitTitle(mid, ["| Blog Résidence Oasis", "| Résidence Oasis"])).toBe(`${mid} | Résidence Oasis`);
    const long = "y".repeat(TITLE_BUDGET + 5);
    expect(fitTitle(long, ["| Résidence Oasis"])).toBe(long);
  });

  test("no blog title grows past the budget because of a suffix", () => {
    for (const article of BLOG_ARTICLES) {
      const t = dictFor(article.lang);
      const title = articleTitle(article.title, [t.seo.blogArticleSuffix, t.seo.brandSuffix]);
      expect(title.length).toBeLessThanOrEqual(Math.max(TITLE_BUDGET, article.title.length));
    }
  });

  test("every page and article fits the space a result page gives it", () => {
    const pages = LOCALES.flatMap((lang) => {
      const { seo } = dictFor(lang);
      const { home, apartments, gallery, contact, attractions, restaurants, reglement, about, blog } = seo;
      return [home, apartments, gallery, contact, attractions, restaurants, reglement, about, blog, ...Object.values(seo.legal)].map(
        ({ title, description }) => ({ id: `${lang}: ${title}`, title, description, longest: PAGE_DESCRIPTION_MAX }),
      );
    });
    const articles = BLOG_ARTICLES.map((article) => {
      const { seo } = dictFor(article.lang);
      return {
        id: `${article.lang}/${article.slug}`,
        title: articleTitle(article.title, [seo.blogArticleSuffix, seo.brandSuffix]),
        description: article.description,
        longest: ARTICLE_DESCRIPTION_MAX,
      };
    });
    const all = [...pages, ...articles];
    expect(all.filter(({ title }) => title.length > TITLE_BUDGET).map(({ id, title }) => `${id} (${title.length})`)).toEqual([]);
    expect(
      all.filter(({ description, longest }) => description.length < 70 || description.length > longest).map(({ id, description }) => `${id} (${description.length})`),
    ).toEqual([]);
  });

  test("the home page title leaves room for the wide letters of Latin text", () => {
    for (const lang of ["fr", "en"] as const) expect(dictFor(lang).seo.home.title.length).toBeLessThanOrEqual(60);
  });

  test("a year tail gives way before the question does", () => {
    const long = "Quels sont les sites touristiques incontournables de la wilaya de Skikda ? Guide 2026";
    expect(articleTitle(long, ["| Résidence Oasis"])).toBe("Quels sont les sites touristiques incontournables de la wilaya de Skikda ?");
    expect(articleTitle("Plage ? Guide 2026", ["| Résidence Oasis"])).toBe("Plage ? Guide 2026 | Résidence Oasis");
    expect(articleTitle("How Much Does a Night in a Skikda Apartment Cost? 2026 Pricing Guide", ["| Oasis Residence"])).toBe(
      "How Much Does a Night in a Skikda Apartment Cost?",
    );
  });
});

describe("apartment snippets", () => {
  for (const lang of LOCALES) {
    test(`${lang}: each apartment has its own short description and title`, () => {
      const seen = new Set<string>();
      for (const apartment of allApartments) {
        const { title, description } = read(apartmentMeta({ params: { lang, slug: apartment.slug } } as never));
        expect(description).not.toContain("{");
        expect(description.length).toBeGreaterThanOrEqual(70);
        expect(description.length).toBeLessThanOrEqual(PAGE_DESCRIPTION_MAX);
        expect(title.length).toBeLessThanOrEqual(TITLE_BUDGET);
        expect(title).toMatch(/Skikda|سكيكدة/u);
        expect(title).toContain(dictFor(lang).seo.brandSuffix);
        for (const text of [title, description]) {
          expect(seen.has(text)).toBe(false);
          seen.add(text);
        }
      }
    });
  }

  test("a title says what people type: the kind of flat, to rent, in Skikda", () => {
    const titleOf = (slug: string) => read(apartmentMeta({ params: { lang: "fr", slug } } as never)).title;
    expect(titleOf("f2-moderne-4")).toBe("F2 à louer à Skikda, 2e étage, 33 m² (N°4) | Résidence Oasis");
    expect(titleOf("f2-jacuzzi-3")).toBe("F2 avec jacuzzi et sauna à Skikda, 4 personnes | Résidence Oasis");
  });

  test("the description states the apartment's real capacity", () => {
    const f3 = allApartments.find((apartment) => apartment.slug === "f3-terrasse-7");
    expect(f3).toBeDefined();
    const { description } = read(apartmentMeta({ params: { lang: "en", slug: "f3-terrasse-7" } } as never));
    expect(description).toContain(`sleeps ${f3?.capacity}`);
  });
});
