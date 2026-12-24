import { describe, expect, test } from "bun:test";

import { allApartments, siteConfig } from "../src/data/appData.ts";
import { LOCALES } from "../src/lib/i18n.ts";
import {
  buildAboutPage,
  buildApartmentSchema,
  buildArticleSchema,
  buildBlogSchema,
  buildBreadcrumbList,
  buildLodgingBusiness,
  buildWebSite,
} from "../src/lib/jsonld.ts";
import { buildMeta, photoShareImage, SITE_URL } from "../src/lib/seo.ts";

/** Raw i18n keys such as "apartment3_name" must never reach the markup. */
const RAW_KEY = /apartment[0-9]+_(name|description)/;

const apartment = allApartments[0];

const sampleSchemas = () => ({
  WebSite: buildWebSite(),
  LodgingBusiness: buildLodgingBusiness(),
  BreadcrumbList: buildBreadcrumbList([
    { name: "Accueil", url: "/fr" },
    { name: "Appartements", url: `${SITE_URL}/fr/apartments` },
  ]),
  Apartment: buildApartmentSchema({
    apartment,
    pathname: `/fr/apartments/${apartment.slug}/`,
    name: "Studio Deluxe",
    description: "Studio en bord de mer à Filfila.",
  }),
  Article: buildArticleSchema({
    url: `${SITE_URL}/fr/blog/plage-stora/`,
    headline: "Plage de Stora",
    description: "Guide de la plage de Stora.",
    image: "/og/og-home.jpg",
    datePublished: "2026-07-01",
    dateModified: "2026-07-02",
    inLanguage: "fr",
    authorUrl: `${SITE_URL}/fr/a-propos/`,
    keywords: ["stora", "plage"],
  }),
  Blog: buildBlogSchema(
    `${SITE_URL}/fr/blog/`,
    [
      {
        url: `${SITE_URL}/fr/blog/plage-stora/`,
        headline: "Plage de Stora",
        description: "Guide de la plage de Stora.",
        image: "/og/og-home.jpg",
        datePublished: "2026-07-01",
      },
    ],
    "fr",
  ),
});

/** Walk a JSON-LD tree and yield every [path, value] leaf. */
function* leaves(node, path = "$") {
  if (Array.isArray(node)) {
    for (const [i, child] of node.entries()) yield* leaves(child, `${path}[${i}]`);
    return;
  }
  if (node && typeof node === "object") {
    for (const [key, child] of Object.entries(node)) yield* leaves(child, `${path}.${key}`);
    return;
  }
  yield [path, node];
}

describe("JSON-LD builders", () => {
  const schemas = sampleSchemas();

  test("every builder returns a serialisable object with @context and @type", () => {
    for (const [label, schema] of Object.entries(schemas)) {
      const serialised = JSON.stringify(schema);
      expect(serialised, label).toBeTypeOf("string");
      expect(JSON.parse(serialised), label).toBeTruthy();
      expect(schema["@context"], label).toBe("https://schema.org");
      // An entity may carry several types — an apartment is also a Product, so
      // that its price band is a valid property rather than a silently ignored one.
      expect([].concat(schema["@type"]), label).toContain(label);
    }
  });

  test("no JSON-LD value is NaN, Infinity or an empty string", () => {
    for (const [label, schema] of Object.entries(schemas)) {
      for (const [path, value] of leaves(schema)) {
        if (typeof value === "number") {
          expect(Number.isFinite(value), `${label} ${path}`).toBe(true);
        }
        if (typeof value === "string") {
          expect(value.trim().length, `${label} ${path}`).toBeGreaterThan(0);
        }
      }
    }
  });

  test("no price is zero or negative", () => {
    for (const [label, schema] of Object.entries(schemas)) {
      for (const [path, value] of leaves(schema)) {
        if (/\.price$/.test(path)) {
          expect(typeof value, `${label} ${path}`).toBe("number");
          expect(value, `${label} ${path}`).toBeGreaterThan(0);
        }
      }
    }
  });

  test("every absolute residence-oasis URL is canonical (trailing slash, no double slash)", () => {
    for (const [label, schema] of Object.entries(schemas)) {
      for (const [path, value] of leaves(schema)) {
        if (typeof value !== "string" || !value.startsWith(SITE_URL)) continue;
        const rest = value.slice(SITE_URL.length);
        expect(rest.includes("//"), `${label} ${path} → ${value}`).toBe(false);
        // Page URLs must end with "/"; anchors (#lodging) and asset files are exempt.
        const isAnchor = rest.startsWith("#");
        const isAsset = /\.[a-z0-9]{2,5}$/i.test(rest);
        if (rest !== "" && !isAnchor && !isAsset) {
          expect(rest.endsWith("/"), `${label} ${path} → ${value}`).toBe(true);
        }
      }
    }
  });

  test("buildBreadcrumbList numbers positions from 1 and absolutises relative URLs", () => {
    const crumbs = buildBreadcrumbList([
      { name: "Accueil", url: "/fr" },
      { name: "Blog", url: "/fr/blog/" },
      { name: "Article", url: `${SITE_URL}/fr/blog/plage-stora/` },
    ]);
    expect(crumbs.itemListElement.map((i) => i.position)).toEqual([1, 2, 3]);
    for (const item of crumbs.itemListElement) {
      expect(item.item.startsWith("https://")).toBe(true);
      expect(item.item.endsWith("/")).toBe(true);
    }
  });

  test("buildApartmentSchema publishes the nightly rental price band in DZD", () => {
    const schema = schemas.Apartment;
    expect(schema.offers.priceCurrency).toBe("DZD");
    expect(schema.offers.businessFunction).toBe("http://purl.org/goodrelations/v1#LeaseOut");
    expect(schema.offers.lowPrice).toBe(apartment.pricedz);
    expect(schema.offers.highPrice).toBeGreaterThan(schema.offers.lowPrice);
    expect(schema.offers.availability).toBeUndefined();
    expect(schema.occupancy.maxValue).toBe(apartment.capacity);
  });

  test("an apartment gives its beds and its own Airbnb listing", () => {
    for (const apt of allApartments) {
      const schema = buildApartmentSchema({ apartment: apt, pathname: `/fr/apartments/${apt.slug}`, name: apt.name, description: apt.description });
      expect(schema.sameAs).toBe(apt.airbnbLink);
      expect(schema.bed).toEqual({ "@type": "BedDetails", numberOfBeds: apt.beds });
    }
    // Read on the owner's Airbnb listings in December 2026.
    expect(allApartments.map(({ beds }) => beds)).toEqual([2, 3, 3, 3, 3, 3, 6]);
  });

  test("no two apartments are offered under one name", () => {
    for (const lang of LOCALES) {
      const names = buildLodgingBusiness(lang).makesOffer.map(({ itemOffered }) => itemOffered.name);
      expect(new Set(names).size).toBe(allApartments.length);
    }
  });

  test("no raw i18n key leaks into the apartment or article schemas", () => {
    for (const label of ["Apartment", "Article", "Blog", "WebSite"]) {
      for (const [path, value] of leaves(schemas[label])) {
        if (typeof value === "string") {
          expect(RAW_KEY.test(value), `${label} ${path} → ${value}`).toBe(false);
        }
      }
    }
  });

  test("no raw i18n key leaks into the LodgingBusiness schema", () => {
    for (const [path, value] of leaves(buildLodgingBusiness())) {
      if (typeof value === "string") {
        expect(RAW_KEY.test(value), `${path} → ${value}`).toBe(false);
      }
    }
  });

  test("LodgingBusiness advertises one priced offer per apartment, none claiming stock", () => {
    const schema = schemas.LodgingBusiness;
    expect(schema.makesOffer).toHaveLength(allApartments.length);
    expect(schema.numberOfRooms).toBeUndefined();
    expect(schema.aggregateRating).toBeUndefined();
    expect(schema.sameAs).not.toContain(apartment.airbnbLink);
    for (const offer of schema.makesOffer) {
      // Availability lives in the booking calendar. Hardcoding `InStock` here
      // would be a claim the markup cannot honour, so it must stay absent.
      expect(offer.availability).toBeUndefined();
      expect(offer.priceCurrency).toBe("DZD");
      expect(offer.lowPrice).toBeGreaterThan(0);
    }
    expect(schema.name).toBe(siteConfig.name);
  });

  test("one business, under one identifier and its three names", () => {
    const lodging = schemas.LodgingBusiness;
    const id = `${SITE_URL}#lodging`;
    expect(lodging["@id"]).toBe(id);
    expect(lodging.alternateName).toEqual(["Oasis Residence", "إقامة الواحة"]);
    expect(schemas.WebSite.alternateName).toEqual(lodging.alternateName);
    expect(lodging.contactPoint.telephone).toBe(lodging.telephone);
    for (const reference of [schemas.WebSite.publisher, schemas.Article.author, schemas.Article.publisher, schemas.Blog.publisher]) {
      expect(reference["@id"]).toBe(id);
    }
  });

  test("the about page describes the business and the year it opened", () => {
    const page = buildAboutPage("fr", "À propos");
    expect(page["@type"]).toBe("AboutPage");
    expect(page.url).toBe(`${SITE_URL}/fr/a-propos/`);
    expect(page.mainEntity["@id"]).toBe(`${SITE_URL}#lodging`);
    expect(page.mainEntity.foundingDate).toBe("2025");
  });

  test("the markup claims no opening hours and does not count seasons as offers", () => {
    expect(schemas.LodgingBusiness.openingHoursSpecification).toBeUndefined();
    expect(JSON.stringify(schemas)).not.toContain("offerCount");
  });

  test("an apartment is a product only where its price is given with it", () => {
    for (const offer of schemas.LodgingBusiness.makesOffer) expect(offer.itemOffered["@type"]).toBe("Apartment");
    expect(schemas.Apartment["@type"]).toContain("Product");
  });

  test("localized lodging offers refer to their corresponding canonical detail page", () => {
    for (const lang of LOCALES) {
      const lodging = buildLodgingBusiness(lang);
      const listingUrl = `${SITE_URL}/${lang}/apartments/${apartment.slug}/`;
      expect(lodging.makesOffer[0].url).toBe(listingUrl);
      expect(lodging.makesOffer[0].itemOffered["@id"]).toBe(listingUrl);
    }
  });
});

describe("buildMeta", () => {
  const findTag = (tags, predicate) => tags.find(predicate);
  const allTags = (tags, predicate) => tags.filter(predicate);

  test("canonical and og:url are the same trailing-slash absolute URL", () => {
    for (const lang of LOCALES) {
      for (const pathname of ["", "/", "/apartments", "apartments/", "/blog/plage-stora"]) {
        const tags = buildMeta({ lang, pathname, title: "T", description: "D" });
        const canonical = findTag(tags, (t) => t.rel === "canonical").href;
        const ogUrl = findTag(tags, (t) => t.property === "og:url").content;
        expect(canonical).toBe(ogUrl);
        expect(canonical.startsWith(`${SITE_URL}/${lang}/`)).toBe(true);
        expect(canonical.endsWith("/")).toBe(true);
        expect(canonical.slice(SITE_URL.length).includes("//")).toBe(false);
      }
    }
  });

  test("every locale plus x-default gets an hreflang alternate", () => {
    const tags = buildMeta({ lang: "fr", pathname: "/contact", title: "T", description: "D" });
    const alternates = allTags(tags, (t) => t.rel === "alternate");
    expect(alternates.map((t) => t.hrefLang)).toEqual([...LOCALES, "x-default"]);
    for (const alternate of alternates) {
      expect(alternate.href.endsWith("/contact/")).toBe(true);
    }
    // x-default points at the default locale.
    expect(alternates.at(-1).href).toBe(`${SITE_URL}/fr/contact/`);
  });

  test("relative OG images are absolutised, absolute ones left alone", () => {
    const relative = buildMeta({ lang: "en", pathname: "", title: "T", description: "D" });
    expect(findTag(relative, (t) => t.property === "og:image").content).toStartWith(SITE_URL);

    const absolute = buildMeta({
      lang: "en",
      pathname: "",
      title: "T",
      description: "D",
      image: "https://cdn.example.com/x.png",
    });
    expect(findTag(absolute, (t) => t.property === "og:image").content).toBe(
      "https://cdn.example.com/x.png",
    );
  });

  test("only known share cards get declared dimensions and file type", () => {
    const base = { lang: "fr", pathname: "/apartments", title: "T", description: "D" };
    const imageDetails = (image) => Object.fromEntries(
      buildMeta({ ...base, image })
        .filter((tag) => /^og:image:(width|height|type)$/.test(tag.property ?? ""))
        .map((tag) => [tag.property, tag.content]),
    );

    expect(imageDetails("/og/og-home.jpg")).toEqual({
      "og:image:width": "1200",
      "og:image:height": "630",
      "og:image:type": "image/jpeg",
    });
    expect(imageDetails(photoShareImage("/assets/COMMON/00-background.avif"))).toEqual({
      "og:image:width": "1200",
      "og:image:height": "630",
      "og:image:type": "image/jpeg",
    });
    expect(imageDetails("/og/apartment-studio-deluxe-1.jpg")).toEqual({
      "og:image:width": "1200",
      "og:image:height": "630",
      "og:image:type": "image/jpeg",
    });
    expect(imageDetails("/assets/1-STUDIO/01.avif")).toEqual({});
    expect(imageDetails("https://cdn.example.com/photo.png")).toEqual({});
  });

  test("a photo's preview card has a stable address of its own", () => {
    expect(photoShareImage("/assets/COMMON/00-background.avif")).toBe("/og/photo-common-00-background.jpg");
    expect(photoShareImage("/assets/7-F3/01.avif")).toBe("/og/photo-7-f3-01.jpg");
  });

  test("the preview image is described by its own words when it has some", () => {
    const base = { lang: "fr", pathname: "", title: "Titre", description: "D" };
    const altOf = (tags) => findTag(tags, (t) => t.property === "og:image:alt").content;
    expect(altOf(buildMeta(base))).toBe("Titre");
    expect(altOf(buildMeta({ ...base, imageAlt: "La plage au lever du jour" }))).toBe("La plage au lever du jour");
  });

  test("noindex flips the robots directive", () => {
    const indexed = buildMeta({ lang: "fr", pathname: "", title: "T", description: "D" });
    expect(findTag(indexed, (t) => t.name === "robots").content).toBe("index, follow");
    const hidden = buildMeta({
      lang: "fr",
      pathname: "",
      title: "T",
      description: "D",
      noindex: true,
    });
    expect(findTag(hidden, (t) => t.name === "robots").content).toBe("noindex, nofollow");
    expect(allTags(hidden, (t) => t.rel === "canonical" || t.rel === "alternate")).toHaveLength(0);
  });

  test("jsonLd payloads ride along as valid script:ld+json entries", () => {
    const tags = buildMeta({
      lang: "fr",
      pathname: "/apartments",
      title: "T",
      description: "D",
      jsonLd: [buildWebSite(), buildLodgingBusiness()],
    });
    const scripts = allTags(tags, (t) => "script:ld+json" in t);
    expect(scripts).toHaveLength(2);
    for (const script of scripts) {
      expect(() => JSON.parse(JSON.stringify(script["script:ld+json"]))).not.toThrow();
    }
  });

  test("no raw i18n key reaches any meta tag", () => {
    const tags = buildMeta({
      lang: "fr",
      pathname: "/apartments",
      title: "Nos appartements",
      description: "Sept logements en bord de mer.",
      jsonLd: [buildWebSite(), buildLodgingBusiness()],
    });
    for (const [path, value] of leaves(tags)) {
      if (typeof value === "string") {
        expect(RAW_KEY.test(value), `${path} → ${value}`).toBe(false);
      }
    }
  });
});
