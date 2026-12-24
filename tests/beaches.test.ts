import { describe, expect, test } from "bun:test";

import { formatKm } from "../src/components/beaches/km.ts";
import { beachCopy } from "../src/components/beaches/useBeachCopy.ts";
import { COAST_W, HOME_POINT, PINS, SIDE_PINS } from "../src/components/beaches/coast.ts";
import { BEACHES, RESORTS, beachReach, beachesBy, nearestBeaches, resortAnchor } from "../src/data/beaches.ts";
import { dictFor } from "../src/lib/i18n.ts";
import { buildBeachList } from "../src/lib/jsonld.ts";
import { LOCALES } from "../src/lib/locales.ts";

/** What a beach may carry: how far it is and how it looks, never where it is. */
const BEACH_FIELDS = new Set(["id", "kind", "side", "km", "travel", "road", "extras", "glyph", "photo", "placePhoto", "guide"]);

describe("beach data", () => {
  test("publishes the distance from the residence and no position", () => {
    for (const beach of BEACHES) {
      for (const key of Object.keys(beach)) expect(BEACH_FIELDS.has(key)).toBe(true);
      expect(beach.km).toBeGreaterThan(0);
    }
  });

  test("lists thirteen beaches: Jeanne d'Arc, four private, eight wild", () => {
    expect(BEACHES).toHaveLength(13);
    expect(new Set(BEACHES.map((b) => b.id)).size).toBe(13);
    expect(beachesBy("public").map((b) => b.id)).toEqual(["jeanne-darc"]);
    expect(beachesBy("private")).toHaveLength(4);
    expect(beachesBy("wild", "east")).toHaveLength(5);
    expect(beachesBy("wild", "west")).toHaveLength(3);
  });

  test("counts the beaches a walk away on foot, the owner's 600 m and 700 m first", () => {
    const byId = Object.fromEntries(BEACHES.map((b) => [b.id, b]));
    expect(byId["rusica-park"]).toMatchObject({ km: 0.6, travel: "foot" });
    expect(byId["jeanne-darc"]).toMatchObject({ km: 0.7, travel: "foot" });
    expect(byId["royal-tulip"]).toMatchObject({ km: 1, travel: "foot" });
    for (const beach of BEACHES) expect(beach.travel === "foot").toBe(beach.km <= 1);
  });

  test("lists by distance, nearest first", () => {
    const kms = beachesBy("wild").map((b) => b.km);
    expect(kms).toEqual([...kms].sort((a, b) => a - b));
    expect(nearestBeaches(3).map((b) => b.km)).toEqual(
      [...BEACHES].map((b) => b.km).sort((a, b) => a - b).slice(0, 3),
    );
  });

  test("the meter grows with the distance and ends full on the farthest beach", () => {
    const reaches = [...BEACHES].sort((a, b) => a.km - b.km).map((b) => beachReach(b.km));
    expect(reaches).toEqual([...reaches].sort((a, b) => a - b));
    expect(reaches[reaches.length - 1]).toBe(1);
  });

  test("the public beach stands in front of the residence, every list keeps its side's beaches", () => {
    const front = PINS.find((p) => p.beach.id === "jeanne-darc");
    expect(front?.x).toBeCloseTo(HOME_POINT[0] / COAST_W, 5);
    expect(front?.along).toBe(0);
    const listed = [...SIDE_PINS.west, ...SIDE_PINS.east].map((p) => p.beach.id).sort();
    expect(listed).toEqual(BEACHES.map((b) => b.id).sort());
    for (const side of ["west", "east"] as const) {
      const kms = SIDE_PINS[side].map((p) => p.beach.km);
      expect(kms).toEqual([...kms].sort((a, b) => a - b));
    }
  });

  test("the coast reads west to east, every pin inside the drawing", () => {
    expect(PINS).toHaveLength(BEACHES.length);
    const xs = PINS.map((p) => p.x);
    expect(xs).toEqual([...xs].sort((a, b) => a - b));
    for (const { x, y } of PINS) {
      expect(x).toBeGreaterThan(0);
      expect(x).toBeLessThan(1);
      expect(y).toBeGreaterThan(0);
      expect(y).toBeLessThan(1);
    }
  });
});

describe("beach copy", () => {
  for (const lang of LOCALES) {
    const b = beachCopy(lang);

    test(`${lang}: every beach, road and extra has its words`, () => {
      const names = BEACHES.map((beach) => b.items[beach.id]);
      for (const name of names) expect(name?.trim().length).toBeGreaterThan(0);
      expect(new Set(names).size).toBe(BEACHES.length);
      for (const beach of BEACHES) {
        expect(b.road[beach.road]?.trim().length).toBeGreaterThan(0);
        for (const extra of beach.extras) expect(b.extras[extra]?.trim().length).toBeGreaterThan(0);
      }
    });
  }

  test("distances read in each language, Arabic in Latin digits, metres under a kilometre", () => {
    expect(formatKm("fr", 1.4, dictFor("fr").beaches)).toBe("1,4\u00a0km");
    expect(formatKm("en", 1.4, dictFor("en").beaches)).toBe("1.4\u00a0km");
    expect(formatKm("ar", 59, dictFor("ar").beaches)).toBe("59\u00a0كم");
    expect(formatKm("fr", 0.6, dictFor("fr").beaches)).toBe("600\u00a0m");
    expect(formatKm("ar", 0.7, dictFor("ar").beaches)).toBe("700\u00a0م");
    expect(formatKm("en", 1, dictFor("en").beaches)).toBe("1\u00a0km");
  });
});

describe("beach list structured data", () => {
  test("names each beach and links to its card, without coordinates", () => {
    const list = buildBeachList({
      name: "Plages",
      pathname: "/fr/attractions/",
      beaches: BEACHES.map((beach) => ({ name: beach.id, anchor: `plage-${beach.id}` })),
    });
    const json = JSON.stringify(list);
    expect(list.numberOfItems).toBe(BEACHES.length);
    expect(json).not.toContain("geo");
    expect(json).not.toContain("latitude");
    expect(json).toContain("/fr/attractions/#plage-cap-de-fer");
  });

  test("lists the resorts after the beaches, each linking to its card", () => {
    const list = buildBeachList({
      name: "Attractions",
      pathname: "/fr/attractions/",
      beaches: BEACHES.map((beach) => ({ name: beach.id, anchor: `plage-${beach.id}` })),
      resorts: RESORTS.map((resort) => ({ name: resort.id, anchor: resortAnchor(resort.id) })),
    });
    expect(list.numberOfItems).toBe(BEACHES.length + RESORTS.length);
    const json = JSON.stringify(list);
    expect(json).toContain('"@type":"Resort"');
    expect(json).toContain("/fr/attractions/#complexe-marina-dor");
  });
});

describe("resorts", () => {
  test("each stands behind its own private beach and shares its distance", () => {
    for (const resort of RESORTS) {
      const beach = BEACHES.find((b) => b.id === resort.beach);
      expect(beach?.kind).toBe("private");
      expect(beach?.side).toBe(resort.side);
      expect(resort.km).toBe(beach?.km ?? Number.NaN);
    }
    expect(RESORTS.map((r) => r.id)).toEqual(["rusica-park", "marina-dor"]);
  });

  for (const lang of ["fr", "en", "ar"] as const) {
    test(`${lang}: every resort and feature has its words`, () => {
      const r = beachCopy(lang).resorts;
      for (const resort of RESORTS) {
        expect(r.items[resort.id].name.trim().length).toBeGreaterThan(0);
        expect(r.items[resort.id].detail.trim().length).toBeGreaterThan(0);
        for (const feature of resort.features) expect(r.features[feature].trim().length).toBeGreaterThan(0);
      }
    });
  }
});

describe("swimming bans", () => {
  test("the page warns, in every language, that swimming is banned on some wild beaches", () => {
    const sophia = { fr: "Sophia", en: "Sophia", ar: "صوفيا" };
    for (const lang of LOCALES) {
      const { swim } = beachCopy(lang).wild;
      // The years of the lists, and the civil protection numbers to check the current one.
      for (const fact of ["2023", "2025", "2026", "14", "1021"]) expect(swim.text).toContain(fact);
      // Sophia is unguarded and people drowned there: the warning names it.
      expect(swim.text).toContain(sophia[lang]);
      expect(swim.link.length).toBeGreaterThan(0);
    }
  });
});
