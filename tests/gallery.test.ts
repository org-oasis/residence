import { describe, expect, test } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { allApartments, galleryImages } from "../src/data/appData";
import { dictFor, LOCALES } from "../src/lib/i18n";

const PUBLIC = join(import.meta.dir, "..", "public");

describe("gallery photographs", () => {
  test("every photograph exists, once", () => {
    expect(new Set(galleryImages.map(({ id }) => id)).size).toBe(galleryImages.length);
    expect(new Set(galleryImages.map(({ src }) => src)).size).toBe(galleryImages.length);
    for (const { src } of galleryImages) expect({ src, exists: existsSync(join(PUBLIC, src)) }).toEqual({ src, exists: true });
  });

  test("an apartment photograph belongs to a real apartment", () => {
    const ids = new Set(allApartments.map(({ id }) => String(id)));
    for (const { src, category, apartment } of galleryImages) {
      expect({ src, known: category === "apartments" ? ids.has(apartment ?? "") : apartment === undefined }).toEqual({ src, known: true });
    }
  });

  test("no apartment shows the photograph of another one", () => {
    const owners = new Map<string, string>();
    for (const { slug, images } of allApartments) {
      for (const src of images) {
        const picture = String(Bun.hash(readFileSync(join(PUBLIC, src))));
        expect({ src, sameAs: owners.get(picture) }).toEqual({ src, sameAs: undefined });
        owners.set(picture, `${slug} ${src}`);
      }
    }
  });

  test("every apartment photograph is in the gallery", () => {
    const shown = new Set(galleryImages.map(({ src }) => src));
    expect(allApartments.flatMap(({ images }) => images).filter((src) => !shown.has(src))).toEqual([]);
  });

  for (const lang of LOCALES) {
    test(`${lang}: no filter opens on an empty grid, and every subject has a name`, () => {
      const { filters, subjects } = dictFor(lang).gallery;
      const categories = new Set<string>(galleryImages.map(({ category }) => category));
      const offered = Object.keys(filters).filter((key) => key !== "all" && key !== "allApartments");
      expect(offered.filter((key) => !categories.has(key))).toEqual([]);
      for (const { subject } of galleryImages) expect(subjects[subject].trim().length).toBeGreaterThan(0);
    });
  }
});
