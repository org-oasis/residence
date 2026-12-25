import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

import {
  buildRows,
  icsDateToIso,
  parseIcs,
  shiftIsoDate,
  unfoldIcsLines,
} from "../scripts/airbnb-feed.mjs";
import {
  getBookingDays,
  getCalendarStartMonth,
  groupBookingsIntoStays,
  parseIsoDate,
  reservationKey,
  toIsoDate,
} from "../src/components/calendar/utils.ts";

const FIXTURES = join(dirname(fileURLToPath(import.meta.url)), "fixtures");
const TODAY = "2026-08-07";

const booking = (start, end, source = null, id = `${start}_${end}_${source}`) => ({
  id,
  apartment_id: "x",
  start_date: start,
  end_date: end,
  source,
});

const expandBookingsToDates = (rows, from, until) =>
  Array.from(getBookingDays(rows, from, until).booked, parseIsoDate);

/**
 * The pills the calendar draws: one per reservation, clipped to the visible floor.
 * A trailing "*" marks a stay already under way, which keeps a square left edge.
 */
const stayPills = (rows, todayIso) => {
  const floor = parseIsoDate(todayIso);
  return groupBookingsIntoStays(rows)
    .filter((stay) => stay.end >= floor)
    .map((stay) => {
      const startsInPast = stay.start < floor;
      const start = startsInPast ? floor : stay.start;
      return `${toIsoDate(start)}..${toIsoDate(stay.end)}${startsInPast ? "*" : ""}`;
    });
};

/** Occupied days joined into stretches; a free day separates two stretches. */
const splitContiguousRuns = (dates) =>
  [...dates].sort((a, b) => a - b).reduce((runs, day) => {
    const last = runs.at(-1);
    return last && shiftIsoDate(toIsoDate(last.end), 1) >= toIsoDate(day)
      ? [...runs.slice(0, -1), { start: last.start, end: day }]
      : [...runs, { start: day, end: day }];
  }, []);

const isoRuns = (dates) =>
  splitContiguousRuns(dates).map((r) => `${toIsoDate(r.start)}..${toIsoDate(r.end)}`);

const visibleBookings = (rows, todayIso) => {
  const from = toIsoDate(getCalendarStartMonth(parseIsoDate(todayIso)));
  return rows.filter((r) => r.end_date >= from);
};

describe("three full months of calendar history", () => {
  test("keeps the true edges of clipped stays and single nights across a clock change", () => {
    const rows = [
      booking("2026-10-22", "2026-10-24"),
      booking("2026-10-25", "2026-10-25"),
      booking("2026-10-26", "2026-10-28"),
    ];
    const days = getBookingDays(rows, new Date(2026, 9, 24, 18), new Date(2026, 9, 26, 6));
    expect([...days.booked]).toEqual(["2026-10-24", "2026-10-25", "2026-10-26"]);
    expect([...days.bookingStart]).toEqual(["2026-10-26"]);
    expect([...days.bookingEnd]).toEqual(["2026-10-24"]);
    expect([...days.bookingStandalone]).toEqual(["2026-10-25"]);
  });

  test("does not expand booked nights past the last month users can reach", () => {
    const floor = parseIsoDate("2026-07-01");
    const ceiling = parseIsoDate("2026-10-02");
    const rows = [booking("2026-09-30", "2026-10-04")];
    expect(expandBookingsToDates(rows, floor, ceiling).map(toIsoDate)).toEqual([
      "2026-09-30", "2026-10-01", "2026-10-02",
    ]);
  });

  test.each([
    ["2026-10-01", "2026-07-01"],
    ["2026-10-27", "2026-07-01"],
    ["2026-10-31", "2026-07-01"],
    ["2026-01-31", "2025-10-01"],
    ["2026-03-31", "2025-12-01"],
    ["2028-05-31", "2028-02-01"],
  ])("%s starts at %s", (today, expected) => {
    expect(toIsoDate(getCalendarStartMonth(parseIsoDate(today)))).toBe(expected);
  });

  test("uses local midnight without changing the supplied date", () => {
    const today = new Date(2026, 9, 31, 23, 59, 59);
    const original = today.getTime();
    expect(getCalendarStartMonth(today).getTime()).toBe(new Date(2026, 6, 1).getTime());
    expect(today.getTime()).toBe(original);
  });

  test("includes both ends of July, August and September, plus current and future bookings", () => {
    const expected = [
      "2026-07-01", "2026-07-31", "2026-08-01", "2026-08-31",
      "2026-09-01", "2026-09-30", "2026-10-01", "2026-10-27", "2026-11-01",
    ];
    const rows = expected.map((day) => booking(day, day));
    const days = expandBookingsToDates(rows, getCalendarStartMonth(parseIsoDate("2026-10-27")));
    expect(days.map(toIsoDate)).toEqual(expected);
  });

  test("clips a stay crossing July 1 and excludes bookings ending in June", () => {
    const rows = [booking("2026-06-20", "2026-06-30"), booking("2026-06-29", "2026-07-02")];
    const days = expandBookingsToDates(rows, getCalendarStartMonth(parseIsoDate("2026-10-27")));
    expect(days.map(toIsoDate)).toEqual(["2026-07-01", "2026-07-02"]);
  });

  test("retains the actual start and end of an elapsed reservation", () => {
    const rows = [booking("2026-08-04", "2026-08-08", "airbnb:3:past")];
    const floor = toIsoDate(getCalendarStartMonth(parseIsoDate("2026-10-27")));
    expect(stayPills(rows, floor)).toEqual(["2026-08-04..2026-08-08"]);
  });

  for (let apt = 1; apt <= 7; apt += 1) {
    test(`apartment ${apt}: saved August bookings are still visible in October`, () => {
      const feed = readFileSync(join(FIXTURES, `apt${apt}.ics`), "utf8");
      const floor = getCalendarStartMonth(parseIsoDate("2026-10-27"));
      const savedRows = buildRows(String(apt), parseIcs(feed), toIsoDate(floor));
      const painted = expandBookingsToDates(savedRows, floor).map(toIsoDate).sort();
      expect(painted.length).toBeGreaterThan(0);
      expect(painted).toEqual([...nightsFromIcsIndependently(feed, toIsoDate(floor))].sort());
    });
  }
});

/**
 * Independent re-implementation of "which nights does this feed occupy",
 * deliberately not sharing code with parseIcs/buildRows so the two can disagree.
 */
function nightsFromIcsIndependently(text, todayIso) {
  const nights = new Set();
  for (const block of text.split("BEGIN:VEVENT").slice(1)) {
    const start = /DTSTART[^:]*:(\d{4})(\d{2})(\d{2})/.exec(block);
    const end = /DTEND[^:]*:(\d{4})(\d{2})(\d{2})/.exec(block);
    if (!start || !end) continue;
    const from = Date.UTC(+start[1], +start[2] - 1, +start[3]);
    const until = Date.UTC(+end[1], +end[2] - 1, +end[3]);
    for (let t = from; t < until; t += 86400000) {
      const day = new Date(t).toISOString().slice(0, 10);
      if (day >= todayIso) nights.add(day);
    }
  }
  return nights;
}

describe("iCal parsing", () => {
  test("unfolds RFC 5545 continuation lines", () => {
    expect(unfoldIcsLines("DESCRIPTION:abc\r\n def\r\nSUMMARY:x")).toEqual([
      "DESCRIPTION:abcdef",
      "SUMMARY:x",
    ]);
  });

  test("reads both date-only and date-time forms", () => {
    expect(icsDateToIso("20260813")).toBe("2026-08-13");
    expect(icsDateToIso("20260813T120000Z")).toBe("2026-08-13");
    expect(icsDateToIso("nope")).toBeNull();
  });

  test("shifts dates across month, year and leap-day boundaries", () => {
    expect(shiftIsoDate("2026-09-01", -1)).toBe("2026-08-31");
    expect(shiftIsoDate("2027-01-01", -1)).toBe("2026-12-31");
    expect(shiftIsoDate("2028-03-01", -1)).toBe("2028-02-29");
  });

  test("a folded description does not derail the surrounding fields", () => {
    const ics = [
      "BEGIN:VEVENT",
      "DTSTART;VALUE=DATE:20260813",
      "DTEND;VALUE=DATE:20260817",
      "SUMMARY:Reserved",
      "UID:u1@fixture.test",
      "DESCRIPTION:Reservation URL: https://example.test/hosting/reservations/de",
      " tails/HMFIXTURE1\\nPhone Number (Last 4 Digits): 0000",
      "END:VEVENT",
    ].join("\r\n");
    const [event] = parseIcs(ics);
    expect(event.startDate).toBe("2026-08-13");
    expect(event.endDateExclusive).toBe("2026-08-17");
    expect(event.uid).toBe("u1@fixture.test");
  });

  test("never persists guest-identifying data from the description", () => {
    const ics = [
      "BEGIN:VEVENT",
      "DTSTART;VALUE=DATE:20260813",
      "DTEND;VALUE=DATE:20260817",
      "SUMMARY:Reserved",
      "UID:u1@fixture.test",
      "DESCRIPTION:Reservation URL: https://example.test/hosting/reservations/de",
      " tails/HMFIXTURE1\\nPhone Number (Last 4 Digits): 1234",
      "END:VEVENT",
    ].join("\r\n");
    const [row] = buildRows("6", parseIcs(ics), TODAY);
    const serialised = JSON.stringify(row);
    expect(serialised).not.toContain("HMFIXTURE1");
    expect(serialised).not.toContain("1234");
    expect(serialised).not.toContain("example.test");
    expect(row.note).toBe("Airbnb — Reserved");
  });
});

describe("iCal -> booking rows", () => {
  const ics = (start, end, summary = "Reserved", uid = "u@fixture.test") =>
    [
      "BEGIN:VEVENT",
      `DTSTART;VALUE=DATE:${start}`,
      `DTEND;VALUE=DATE:${end}`,
      `SUMMARY:${summary}`,
      `UID:${uid}`,
      "END:VEVENT",
    ].join("\r\n");

  test("DTEND is exclusive: the last night is the day before check-out", () => {
    const [row] = buildRows("6", parseIcs(ics("20260813", "20260817")), TODAY);
    expect([row.start_date, row.end_date]).toEqual(["2026-08-13", "2026-08-16"]);
  });

  test("a one-night stay collapses to a single day", () => {
    const [row] = buildRows("6", parseIcs(ics("20260808", "20260809")), TODAY);
    expect([row.start_date, row.end_date]).toEqual(["2026-08-08", "2026-08-08"]);
  });

  test("drops stays that already ended", () => {
    expect(buildRows("6", parseIcs(ics("20260801", "20260805")), TODAY)).toEqual([]);
  });

  test("keeps a stay that started before today and ends later", () => {
    const [row] = buildRows("6", parseIcs(ics("20260803", "20260812")), TODAY);
    expect([row.start_date, row.end_date]).toEqual(["2026-08-03", "2026-08-11"]);
  });

  test("drops a zero-night event (check-out same day as check-in)", () => {
    expect(buildRows("6", parseIcs(ics("20260810", "20260810")), TODAY)).toEqual([]);
  });

  test("namespaces external_uid per apartment so feeds cannot collide", () => {
    const [a] = buildRows("4", parseIcs(ics("20260813", "20260817", "Reserved", "same@x")), TODAY);
    const [b] = buildRows("6", parseIcs(ics("20260813", "20260817", "Reserved", "same@x")), TODAY);
    expect(a.external_uid).not.toBe(b.external_uid);
  });

  test("keeps blocks and reservations apart in the note, never in availability", () => {
    const [block] = buildRows(
      "6",
      parseIcs(ics("20260817", "20260822", "Airbnb (Not available)")),
      TODAY,
    );
    expect(block.note).toBe("Airbnb — Not available");
    expect([block.start_date, block.end_date]).toEqual(["2026-08-17", "2026-08-21"]);
  });
});

describe("occupied-day expansion", () => {
  test("keeps the last night when a time zone skips midnight during a stay", () => {
    // America/Santiago starts 6 September 2026 at 01:00 and the 7th at 00:00.
    const days = getBookingDays([booking("2026-09-05", "2026-09-07")]);
    expect([...days.booked]).toEqual(["2026-09-05", "2026-09-06", "2026-09-07"]);
  });

  test("de-duplicates days claimed by two overlapping bookings", () => {
    const days = expandBookingsToDates([
      booking("2026-08-02", "2026-08-04"),
      booking("2026-08-03", "2026-08-05"),
    ]);
    expect(days.map(toIsoDate).sort()).toEqual([
      "2026-08-02",
      "2026-08-03",
      "2026-08-04",
      "2026-08-05",
    ]);
  });

  test("ignores a booking whose end precedes its start", () => {
    expect(expandBookingsToDates([booking("2026-08-10", "2026-08-08")])).toEqual([]);
  });

  test("clips a stay in progress to today, keeping the nights still to come", () => {
    const days = expandBookingsToDates([booking("2026-08-04", "2026-08-08")], parseIsoDate(TODAY));
    expect(days.map(toIsoDate)).toEqual(["2026-08-07", "2026-08-08"]);
  });

  test("drops a stay lying entirely in the past", () => {
    expect(
      expandBookingsToDates([booking("2026-08-01", "2026-08-05")], parseIsoDate(TODAY)),
    ).toEqual([]);
  });
});

describe("reservation grouping keys", () => {
  test("legacy rows written before the scheme never group", () => {
    expect(reservationKey({ source: "airbnb" })).toBeNull();
    expect(reservationKey({ source: "manual" })).toBeNull();
    expect(reservationKey({})).toBeNull();
    expect(reservationKey({ source: "airbnb:6:block" })).toBe("airbnb:6:block");
  });
});

describe("one pill per reservation", () => {
  test("two guests arriving back to back stay two pills", () => {
    const rows = [
      booking("2026-08-08", "2026-08-11", "airbnb:6:res-a"),
      booking("2026-08-12", "2026-08-14", "airbnb:6:res-b"),
    ];
    expect(stayPills(rows, TODAY)).toEqual([
      "2026-08-08..2026-08-11",
      "2026-08-12..2026-08-14",
    ]);
  });

  test("consecutive blocked days read as a single pill", () => {
    const rows = [
      booking("2026-08-07", "2026-08-08", "airbnb:7:block"),
      booking("2026-08-09", "2026-08-09", "airbnb:7:block"),
    ];
    expect(stayPills(rows, TODAY)).toEqual(["2026-08-07..2026-08-09"]);
  });

  test("keeps touching rows of the same reservation grouped across an overlapping event", () => {
    const rows = [
      booking("2026-08-07", "2026-08-09", "airbnb:7:block"),
      booking("2026-08-08", "2026-08-08", "airbnb:7:reservation"),
      booking("2026-08-10", "2026-08-11", "airbnb:7:block"),
    ];
    expect(stayPills(rows, TODAY)).toEqual(["2026-08-07..2026-08-11", "2026-08-08..2026-08-08"]);
  });

  test("blocks sharing a key but separated by a free night stay apart", () => {
    const rows = [
      booking("2026-08-07", "2026-08-08", "airbnb:7:block"),
      booking("2026-08-10", "2026-08-11", "airbnb:7:block"),
    ];
    expect(stayPills(rows, TODAY)).toEqual([
      "2026-08-07..2026-08-08",
      "2026-08-10..2026-08-11",
    ]);
  });

  test("adjacent manual blocks with one group key become one reservation", () => {
    const key = "manual:group-a";
    const rows = [
      booking("2026-08-07", "2026-08-09", key),
      booking("2026-08-10", "2026-08-12", key),
    ];
    expect(stayPills(rows, TODAY)).toEqual(["2026-08-07..2026-08-12"]);
  });

  test("manual blocks with separate group keys stay two reservations", () => {
    const rows = [
      booking("2026-08-07", "2026-08-09", "manual:group-a"),
      booking("2026-08-10", "2026-08-12", "manual:group-b"),
    ];
    expect(stayPills(rows, TODAY)).toEqual([
      "2026-08-07..2026-08-09",
      "2026-08-10..2026-08-12",
    ]);
  });

  test("a row without a key never joins its neighbour", () => {
    const rows = [booking("2026-08-07", "2026-08-08"), booking("2026-08-09", "2026-08-10")];
    expect(stayPills(rows, TODAY)).toEqual([
      "2026-08-07..2026-08-08",
      "2026-08-09..2026-08-10",
    ]);
  });

  test("a stay already under way is clipped and keeps its square left edge", () => {
    const rows = [booking("2026-08-04", "2026-08-08", "airbnb:3:res-a")];
    expect(stayPills(rows, TODAY)).toEqual(["2026-08-07..2026-08-08*"]);
  });

  test("a stay lying entirely in the past draws nothing", () => {
    expect(stayPills([booking("2026-08-01", "2026-08-05", "airbnb:3:old")], TODAY)).toEqual([]);
  });
});

describe("regression: apartment 6, August 2026 (stored history and availability)", () => {
  // The database retains elapsed stays even after Airbnb drops them from its
  // feed. Show that history while preserving the gaps between upcoming stays.
  const dbRows = [
    booking("2026-08-01", "2026-08-01"),
    booking("2026-08-02", "2026-08-04"),
    booking("2026-08-03", "2026-08-05"),
    booking("2026-08-06", "2026-08-06"),
    booking("2026-08-07", "2026-08-07"),
    booking("2026-08-08", "2026-08-11"),
    booking("2026-08-13", "2026-08-16"),
    booking("2026-08-17", "2026-08-21"),
  ];

  test("elapsed stays remain visible as booked days", () => {
    const painted = expandBookingsToDates(
      visibleBookings(dbRows, TODAY),
      getCalendarStartMonth(parseIsoDate(TODAY)),
    ).map(toIsoDate);
    expect(painted.filter((d) => d < TODAY).sort()).toEqual([
      "2026-08-01", "2026-08-02", "2026-08-03",
      "2026-08-04", "2026-08-05", "2026-08-06",
    ]);
  });

  test("leaves the 12th bookable between the two occupied stretches", () => {
    const days = expandBookingsToDates(visibleBookings(dbRows, TODAY), parseIsoDate(TODAY));
    expect(isoRuns(days)).toEqual(["2026-08-07..2026-08-11", "2026-08-13..2026-08-21"]);
    expect(days.map(toIsoDate)).not.toContain("2026-08-12");
    expect(days).toHaveLength(14);
  });

  test("draws one pill per reservation from the live feed", () => {
    const feed = readFileSync(join(FIXTURES, "apt6.ics"), "utf8");
    const rows = buildRows("6", parseIcs(feed), TODAY);
    // block, then a guest, then a guest, then a block: four separate stays.
    expect(stayPills(rows, TODAY)).toEqual([
      "2026-08-07..2026-08-07",
      "2026-08-08..2026-08-11",
      "2026-08-13..2026-08-16",
      "2026-08-17..2026-08-21",
    ]);
  });

  test("occupied days are unchanged by the grouping", () => {
    const feed = readFileSync(join(FIXTURES, "apt6.ics"), "utf8");
    const rows = buildRows("6", parseIcs(feed), TODAY);
    expect(isoRuns(expandBookingsToDates(rows, parseIsoDate(TODAY)))).toEqual([
      "2026-08-07..2026-08-11",
      "2026-08-13..2026-08-21",
    ]);
  });
});

describe("apartment 7: the 7-9 August block the owner set by hand", () => {
  const rows = buildRows("7", parseIcs(readFileSync(join(FIXTURES, "apt7.ics"), "utf8")), TODAY);

  test("the three blocked days form a single pill", () => {
    expect(stayPills(rows, TODAY)[0]).toBe("2026-08-07..2026-08-09");
  });

  test("two guests arriving back to back on the 24th stay two pills", () => {
    expect(stayPills(rows, TODAY)).toEqual([
      "2026-08-07..2026-08-09",
      "2026-08-10..2026-08-12",
      "2026-08-22..2026-08-24",
      "2026-08-25..2026-08-27",
    ]);
  });
});

describe("every apartment feed agrees with what the calendar paints", () => {
  for (let apt = 1; apt <= 7; apt += 1) {
    const feed = readFileSync(join(FIXTURES, `apt${apt}.ics`), "utf8");
    const rows = buildRows(String(apt), parseIcs(feed), TODAY);
    const painted = expandBookingsToDates(rows, parseIsoDate(TODAY)).map(toIsoDate).sort();

    test(`apartment ${apt}: painted days equal the feed's occupied nights`, () => {
      const expected = [...nightsFromIcsIndependently(feed, TODAY)].sort();
      expect(painted).toEqual(expected);
    });

    test(`apartment ${apt}: no past day, no duplicate`, () => {
      expect(painted.filter((d) => d < TODAY)).toEqual([]);
      expect(new Set(painted).size).toBe(painted.length);
    });

    test(`apartment ${apt}: occupied stretches are ordered and separated by a free day`, () => {
      const runs = splitContiguousRuns(expandBookingsToDates(rows, parseIsoDate(TODAY)));
      for (let i = 1; i < runs.length; i += 1) {
        const nextDay = shiftIsoDate(toIsoDate(runs[i - 1].end), 1);
        expect(toIsoDate(runs[i].start) > nextDay).toBe(true);
      }
      for (const run of runs) expect(run.end.getTime() >= run.start.getTime()).toBe(true);
    });

    test(`apartment ${apt}: pills are ordered, never overlap, and cover every occupied day`, () => {
      const pills = groupBookingsIntoStays(rows).filter(
        (stay) => stay.end >= parseIsoDate(TODAY),
      );
      for (let i = 1; i < pills.length; i += 1) {
        expect(pills[i].start.getTime()).toBeGreaterThan(pills[i - 1].end.getTime());
      }
      for (const day of painted) {
        const date = parseIsoDate(day);
        expect(pills.some(({ start, end }) => start <= date && date <= end)).toBe(true);
      }
    });

    test(`apartment ${apt}: every Airbnb reservation keeps its own pill`, () => {
      const reservationKeys = new Set(
        rows.filter((r) => !r.source.endsWith(":block")).map((r) => r.source),
      );
      const merged = groupBookingsIntoStays(rows).filter(
        (stay) =>
          stay.bookings.length > 1 && stay.bookings.some((b) => reservationKeys.has(b.source)),
      );
      expect(merged).toEqual([]);
    });
  }
});
