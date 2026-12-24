import { describe, expect, test } from "bun:test";
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";

import { beachCopy } from "../src/components/beaches/useBeachCopy.ts";
import { placePhotoCopy } from "../src/components/kit/placePhotoCopy.ts";
import { restaurantCopy } from "../src/components/restaurants/useRestaurantCopy.ts";
import { galleryImages } from "../src/data/appData.ts";
import { BEACHES, RESORTS } from "../src/data/beaches.ts";
import { licenceUrl, PLACE_PHOTOS, type PlacePhotoId } from "../src/data/place-photos.ts";
import { AREAS, RESTAURANTS, googleMapsLink, restaurantsIn } from "../src/data/restaurants.ts";
import { SIGHTS } from "../src/data/sights.ts";
import { imageVariants } from "../src/lib/image-variants.generated.ts";
import { dictFor } from "../src/lib/i18n.ts";
import { buildBeachList, buildPhotoCredits, buildRestaurantList } from "../src/lib/jsonld.ts";
import { loadGuides } from "../src/lib/blog.server.ts";
import { LOCALES } from "../src/lib/locales.ts";

const PUBLIC = join(import.meta.dir, "../public");
const PHOTOS = Object.entries(PLACE_PHOTOS) as Array<[PlacePhotoId, (typeof PLACE_PHOTOS)[PlacePhotoId]]>;

/** The part of the lists that these tests read. */
interface ItemList {
  numberOfItems: number;
  itemListElement: Array<{ position: number; item: Record<string, unknown> }>;
}

describe("free photographs of places", () => {
  test("every photo in the folder has its author, licence and original page", () => {
    const files = readdirSync(join(PUBLIC, "assets/ATTRACTIONS")).filter((file) => !/-\d+w\.avif$/.test(file));
    expect(files.map((file) => `/assets/ATTRACTIONS/${file}`).sort()).toEqual(PHOTOS.map(([, { src }]) => src).sort());
    for (const [, { src, author, licence, source }] of PHOTOS) {
      expect(existsSync(join(PUBLIC, src))).toBe(true);
      expect(author.trim()).not.toBe("");
      expect(licenceUrl(licence)).toStartWith("https://creativecommons.org/");
      expect(source).toStartWith("https://commons.wikimedia.org/wiki/File:");
    }
  });

  test("all have the same shape, with smaller copies for phones: 1000 pixels wide for a card, 2000 where it is shown large", () => {
    const large: readonly PlacePhotoId[] = ["filfila-sunset", "regional-theatre", "stora-harbour"];
    for (const [id, { src }] of PHOTOS) expect(imageVariants[src]).toEqual(large.includes(id) ? [2000, 1125, 480, 768, 1280] : [1000, 563, 480, 768]);
  });

  test.each([...LOCALES])("%s: each has its own words, short enough for a screen reader", (lang) => {
    const { photos } = placePhotoCopy(lang);
    const alts = PHOTOS.map(([id]) => photos[id].alt);
    expect(new Set(alts).size).toBe(PHOTOS.length);
    for (const alt of alts) {
      expect(alt.length).toBeGreaterThan(20);
      expect(alt.length).toBeLessThanOrEqual(125);
    }
  });

  test("a beach shows its own photo or a free one, never both", () => {
    for (const { photo, placePhoto } of BEACHES) expect(Boolean(photo && placePhoto)).toBe(false);
  });

  test("the photo of the Marina d'Or water park is never shown as Rusica Park", () => {
    const marinaDor = "/assets/COMMON/03.avif";
    expect(BEACHES.filter(({ photo }) => photo === marinaDor).map(({ id }) => id)).toEqual(["royal-tulip"]);
    expect(RESORTS.filter(({ photo }) => photo === marinaDor).map(({ id }) => id)).toEqual(["marina-dor"]);
    expect(galleryImages.find(({ src }) => src === marinaDor)?.subject).toBe("marinaDor");
  });

  test.each([...LOCALES])("%s: the residence's own photos of beaches and resorts are described", (lang) => {
    const { photoAlts, resorts } = beachCopy(lang);
    for (const { id, kind, photo } of BEACHES) if (photo && kind === "private") expect(photoAlts[id]?.length).toBeGreaterThan(20);
    for (const { id } of RESORTS) expect(resorts.items[id].alt.length).toBeGreaterThan(20);
  });

  test("the credits reach search engines with the licence and the author", () => {
    const { "@graph": images } = buildPhotoCredits(["sophia", "roman-theatre"], placePhotoCopy("fr").photos) as { "@graph": Array<Record<string, unknown>> };
    expect(images[0]).toMatchObject({
      "@type": "ImageObject",
      contentUrl: "https://residence-oasis.com/assets/ATTRACTIONS/epave-plage-sophia-skikda.avif",
      license: "https://creativecommons.org/licenses/by-sa/4.0/",
      acquireLicensePage: PLACE_PHOTOS.sophia.source,
      creator: { "@type": "Person", name: "Massi9393" },
    });
    expect(images[1]).toMatchObject({ creator: { "@type": "Organization", name: "Rijksmuseum" } });
  });
});

describe("restaurants", () => {
  test("every area lists at least one address, and every address belongs to one", () => {
    expect(AREAS.flatMap(({ id }) => restaurantsIn(id)).map(({ id }) => id).sort()).toEqual(RESTAURANTS.map(({ id }) => id).sort());
    for (const { id } of AREAS) expect(restaurantsIn(id).length).toBeGreaterThan(0);
    expect(new Set(RESTAURANTS.map(({ id }) => id)).size).toBe(RESTAURANTS.length);
  });

  test("areas with a known distance come nearest first", () => {
    const kms = AREAS.flatMap(({ km }) => km ?? []);
    expect(kms).toEqual([...kms].sort((a, b) => a - b));
  });

  test("a phone number is an Algerian one in international form", () => {
    for (const { phone } of RESTAURANTS) if (phone) expect(phone.replaceAll(" ", "")).toMatch(/^\+213\d{8,9}$/);
  });

  test("a restaurant inside a complex has no Google link, and every other one opens its own listing", () => {
    const complexes = AREAS.filter(({ isComplex }) => isComplex).map(({ id }) => id);
    expect(complexes).toEqual(["rusica-park", "royal-tulip"]);
    for (const { area, google } of RESTAURANTS) expect(google === undefined).toBe(complexes.includes(area));
    const listings = RESTAURANTS.flatMap(({ google }) => google ?? []);
    for (const listing of listings) {
      expect(listing.placeId).toMatch(/^ChIJ[\w-]{23}$/);
      expect(listing.rating).toBeLessThanOrEqual(5);
      const link = new URL(googleMapsLink(listing));
      expect(link.origin + link.pathname).toBe("https://www.google.com/maps/search/");
      expect(link.searchParams.get("query_place_id")).toBe(listing.placeId);
      expect(link.searchParams.get("query")).toContain(listing.name);
    }
    expect(new Set(listings.map(({ placeId }) => placeId)).size).toBe(listings.length);
  });

  test("only well-rated places are listed, but for the best-known table of Stora", () => {
    const low = RESTAURANTS.filter(({ google }) => google && google.rating < 3.7).map(({ id }) => id);
    expect(low).toEqual(["mama-louiza"]);
  });

  test.each([...LOCALES])("%s: every address has a speciality and one short line of its own, and no word is left over", (lang) => {
    const { details, cuisines } = restaurantCopy(lang);
    for (const { id, cuisines: kinds } of RESTAURANTS) {
      expect(kinds.length).toBeGreaterThan(0);
      expect(details[id].length).toBeGreaterThan(12);
      // One line in the narrowest column of the page.
      expect(details[id].length).toBeLessThanOrEqual(51);
      expect(details[id]).toEndWith(".");
    }
    expect(new Set(Object.values(details)).size).toBe(RESTAURANTS.length);
    expect(Object.keys(details).sort()).toEqual(RESTAURANTS.map(({ id }) => id).sort());
    expect(Object.keys(cuisines).sort()).toEqual([...new Set(RESTAURANTS.flatMap(({ cuisines: kinds }) => kinds))].sort());
  });

  test.each([...LOCALES])("%s: areas have the words of their photo and guide, and the result page gives the right count", (lang) => {
    const copy = restaurantCopy(lang);
    for (const { id, photo, guide } of AREAS) {
      expect(copy.areas[id].alt !== "").toBe(photo !== undefined && "own" in photo);
      expect(copy.areas[id].link !== "").toBe(guide !== undefined);
    }
    expect(dictFor(lang).seo.restaurants.description).toStartWith(String(RESTAURANTS.length));
    const guides = AREAS.flatMap(({ guide }) => guide ?? []);
    expect(loadGuides(lang, guides).map(({ slug }) => slug)).toEqual(guides);
  });

  test("the list names each address with its town, and its phone and map only when there is one", () => {
    const list = buildRestaurantList({
      name: "Restaurants",
      pathname: "/fr/restaurants/",
      restaurants: [
        { name: "Mama Louiza", anchor: "restaurant-mama-louiza", cuisines: ["Poisson"], locality: "Stora", map: "https://www.google.com/maps/search/?api=1" },
        { name: "Bunmo Food", anchor: "restaurant-bunmo-food", cuisines: ["Cuisine américaine"], locality: "Filfila", phone: "+213 557 75 96 67" },
        { name: "Carlo Gelato", anchor: "restaurant-carlo-gelato", cuisines: ["Glaces"], locality: "Filfila", isLight: true },
      ],
    }) as unknown as ItemList;
    expect(list.numberOfItems).toBe(3);
    const [louiza, bunmo, gelato] = list.itemListElement.map(({ item }) => item);
    expect(louiza).toMatchObject({
      "@type": "Restaurant",
      servesCuisine: ["Poisson"],
      url: "https://residence-oasis.com/fr/restaurants/#restaurant-mama-louiza",
      address: { addressLocality: "Stora", addressCountry: "DZ" },
    });
    expect(louiza).not.toHaveProperty("telephone");
    expect(louiza).toHaveProperty("hasMap", "https://www.google.com/maps/search/?api=1");
    expect(bunmo).not.toHaveProperty("hasMap");
    expect(bunmo).toMatchObject({ telephone: "+213 557 75 96 67", servesCuisine: ["Cuisine américaine"] });
    expect(gelato).toMatchObject({ "@type": "FoodEstablishment" });
  });
});

describe("sights", () => {
  test.each([...LOCALES])("%s: every sight has its name, its text and its guide, and a drive only with a distance", (lang) => {
    const { items, kind } = beachCopy(lang).sights;
    for (const sight of SIGHTS) {
      expect(items[sight.id].name.trim()).not.toBe("");
      expect(items[sight.id].text.length).toBeGreaterThan(60);
      expect(items[sight.id].trip !== "").toBe(sight.km !== undefined);
      expect(kind[sight.kind].trim()).not.toBe("");
    }
    const guides = SIGHTS.flatMap(({ guide }) => guide ?? []);
    expect(loadGuides(lang, guides).map(({ slug }) => slug)).toEqual(guides);
  });

  test.each([...LOCALES])("%s: the walk warns that the forests were closed in 2026", (lang) => {
    expect(beachCopy(lang).sights.items["la-carriere"].text).toContain("2026");
  });

  test("they close the attractions list as tourist attractions", () => {
    const list = buildBeachList({
      name: "Attractions",
      pathname: "/fr/attractions/",
      beaches: [{ name: "Sophia", anchor: "plage-sophia" }],
      sights: [{ name: "Collo", anchor: "lieu-collo" }],
    }) as unknown as ItemList;
    expect(list.itemListElement.at(-1)?.item).toEqual({
      "@type": "TouristAttraction",
      name: "Collo",
      url: "https://residence-oasis.com/fr/attractions/#lieu-collo",
    });
  });
});
