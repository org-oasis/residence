import { describe, expect, test } from "bun:test";
import { buildRows, fetchIcs, parseIcs, residenceDate } from "../scripts/airbnb-feed.mjs";

const TODAY = "2026-12-19";
const BEGIN = "BEGIN:VCALENDAR\r\nPRODID:-//Fixtures//EN\r\nVERSION:2.0\r\n";
const END = "END:VCALENDAR\r\n";
const event = (uid, start, end) =>
  `BEGIN:VEVENT\r\nUID:${uid}\r\nDTSTART;VALUE=DATE:${start}\r\nDTEND;VALUE=DATE:${end}\r\nEND:VEVENT\r\n`;
const read = (feed) => buildRows("1", parseIcs(feed, { requireCalendar: true }), TODAY);

describe("Airbnb feed", () => {
  const kept = event("keep", "20261224", "20261225");

  // A broken feed must fail as a whole: read in part, it would look like canceled stays.
  test.each([
    ["truncated document", `${BEGIN}${kept}`, "incomplete iCal document"],
    ["truncated event", `${BEGIN}${kept}BEGIN:VEVENT\r\nUID:unfinished\r\n${END}`, "unmatched iCal component"],
    ["impossible date", `${BEGIN}${kept}${event("bad", "20261131", "20261222")}${END}`, "invalid iCal event dates"],
    ["conflicting identifiers", `${BEGIN}${kept}${event("keep", "20261226", "20261227")}${END}`, "share a reservation identifier"],
  ])("refuses a feed with %s", (_reason, feed, message) => {
    expect(() => read(feed)).toThrow(message);
  });

  test("reads an event sent twice once", () => {
    expect(read(`${BEGIN}${kept}${kept}${END}`).map(({ external_uid }) => external_uid)).toEqual(["airbnb:1:keep"]);
  });

  test("uses the residence's date for the boundary between future and past", () => {
    expect(residenceDate(new Date("2026-12-18T23:30:00Z"))).toBe(TODAY);
  });

  test("bounds feed retrieval and keeps private feed URLs out of errors", async () => {
    const originalFetch = globalThis.fetch;
    const url = "https://feed.example.test/private-calendar.ics";
    let signal;
    globalThis.fetch = async (_url, options) => {
      signal = options.signal;
      throw new TypeError(`Network error loading ${url}`);
    };
    try {
      await expect(fetchIcs(url)).rejects.toThrow(/^could not reach iCal feed$/);
      expect(signal).toBeInstanceOf(AbortSignal);
    } finally {
      globalThis.fetch = originalFetch;
    }
  });
});
