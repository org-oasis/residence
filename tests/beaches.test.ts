import { describe, expect, test } from "bun:test";

import { formatKm } from "../src/components/beaches/km.ts";
import { beachCopy } from "../src/components/beaches/useBeachCopy.ts";
import { PINS } from "../src/components/beaches/coast.ts";
import { BEACHES, beachReach, beachesBy, nearestBeaches } from "../src/data/beaches.ts";
import { dictFor } from "../src/lib/i18n.ts";
import { buildBeachList } from "../src/lib/jsonld.ts";
import { LOCALES } from "../src/lib/locales.ts";

/** What a beach may carry: a road distance and how it looks, never where it is. */
const BEACH_FIELDS = new Set(["id", "kind", "side", "km", "road", "extras", "glyph", "photo", "guide"]);

describe("beach data", () => {
  test("publishes the road distance from the residence and no position", () => {
    for (const beach of BEACHES) {
      for (const key of Object.keys(beach)) expect(BEACH_FIELDS.has(key)).toBe(true);
      expect(beach.km).toBeGreaterThan(0);
    }
  });

  test("lists the twelve beaches: four private, eight wild", () => {
    expect(BEACHES).toHaveLength(12);
    expect(new Set(BEACHES.map((b) => b.id)).size).toBe(12);
    expect(beachesBy("private")).toHaveLength(4);
    expect(beachesBy("wild", "east")).toHaveLength(5);
    expect(beachesBy("wild", "west")).toHaveLength(3);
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

  test("distances read in each language, Arabic in Latin digits", () => {
    expect(formatKm("fr", 1.4, dictFor("fr").beaches.km)).toBe("1,4\u00a0km");
    expect(formatKm("en", 1.4, dictFor("en").beaches.km)).toBe("1.4\u00a0km");
    expect(formatKm("ar", 60, dictFor("ar").beaches.km)).toBe("60\u00a0كم");
  });
});

describe("beach list structured data", () => {
  test("names each beach and links to its card, without coordinates", () => {
    const list = buildBeachList({
      name: "Plages",
      pathname: "/fr/beaches/",
      beaches: BEACHES.map((beach) => ({ name: beach.id, anchor: `plage-${beach.id}` })),
    });
    const json = JSON.stringify(list);
    expect(list.numberOfItems).toBe(12);
    expect(json).not.toContain("geo");
    expect(json).not.toContain("latitude");
    expect(json).toContain("/fr/beaches/#plage-cap-de-fer");
  });
});
