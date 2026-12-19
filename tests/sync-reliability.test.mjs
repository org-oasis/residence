import { describe, expect, test } from "bun:test";
import { fileURLToPath } from "node:url";
import { fetchIcs, residenceDate, syncApartment } from "../scripts/sync-airbnb.mjs";

const TODAY = "2026-12-19";
const BEGIN = "BEGIN:VCALENDAR\r\nPRODID:-//Fixtures//EN\r\nVERSION:2.0\r\n";
const END = "END:VCALENDAR\r\n";

function event(uid, start, end) {
  return `BEGIN:VEVENT\r\nUID:${uid}\r\nDTSTART;VALUE=DATE:${start}\r\nDTEND;VALUE=DATE:${end}\r\nEND:VEVENT\r\n`;
}

function booking(id, start_date, end_date) {
  return { id, external_uid: `airbnb:1:${id}`, start_date, end_date };
}

function database(existing, upsertError = null) {
  const writes = [];
  const filter = {
    eq() { return this; },
    like() { return this; },
    gte() { return this; },
    gt() { return this; },
    in() { return this; },
    then(resolve) { resolve({ data: existing, error: null }); },
  };
  return {
    writes,
    from(table) {
      expect(table).toBe("bookings");
      return {
        select() { return filter; },
        upsert(rows) {
          writes.push({ upsert: rows.map(({ external_uid }) => external_uid) });
          return { error: upsertError };
        },
        delete() {
          return { ...filter, in(_column, ids) {
            writes.push({ delete: ids });
            return this;
          } };
        },
      };
    },
  };
}

describe("Airbnb feed reconciliation", () => {
  const upcoming = booking("upcoming", "2026-12-21", "2026-12-27");
  const kept = event("keep", "20261224", "20261225");

  test.each([
    ["truncated document", `${BEGIN}${kept}`],
    ["truncated event", `${BEGIN}${kept}BEGIN:VEVENT\r\nUID:unfinished\r\n${END}`],
    ["impossible date", `${BEGIN}${kept}${event("bad", "20261131", "20261222")}${END}`],
    ["conflicting identifiers", `${BEGIN}${kept}${event("keep", "20261226", "20261227")}${END}`],
  ])("preserves bookings when the feed has %s", async (_reason, feed) => {
    const db = database([upcoming]);
    await expect(syncApartment(db, "1", feed, TODAY, false)).rejects.toThrow();
    expect(db.writes).toEqual([]);
  });

  test("rejects an unexpectedly empty upcoming snapshot", async () => {
    const db = database([upcoming]);
    await expect(syncApartment(db, "1", `${BEGIN}${END}`, TODAY, false)).rejects.toThrow();
    expect(db.writes).toEqual([]);
  });

  test("allows an empty snapshot for an apartment without upcoming bookings", async () => {
    const db = database([]);
    await syncApartment(db, "1", `${BEGIN}${END}`, TODAY, false);
    expect(db.writes).toEqual([]);
  });

  test("de-duplicates an event and deletes only canceled future stays after a successful upsert", async () => {
    const started = booking("started", "2026-12-18", "2026-12-20");
    const sameDay = booking("same-day", TODAY, TODAY);
    const db = database([started, sameDay, upcoming]);
    await syncApartment(db, "1", `${BEGIN}${kept}${kept}${END}`, TODAY, false);
    expect(db.writes).toEqual([{ upsert: ["airbnb:1:keep"] }, { delete: ["upcoming"] }]);
  });

  test("preserves existing bookings on upsert failure", async () => {
    const db = database([upcoming], { message: "mock write failed" });
    await expect(syncApartment(db, "1", `${BEGIN}${kept}${END}`, TODAY, false)).rejects.toThrow();
    expect(db.writes).toEqual([{ upsert: ["airbnb:1:keep"] }]);
  });

  test("uses the residence's date for the boundary between future and past", () => {
    expect(residenceDate(new Date("2026-12-18T23:30:00Z"))).toBe(TODAY);
  });

  test("fails a scheduled run that has no calendar feeds configured", () => {
    const script = fileURLToPath(new URL("../scripts/sync-airbnb.mjs", import.meta.url));
    const result = Bun.spawnSync({
      cmd: [process.execPath, "--no-env-file", script, "--dry-run"],
      env: {
        SUPABASE_URL: "https://residence-calendar.example.test",
        SUPABASE_SECRET_KEY: "fixture-only-not-a-token",
      },
      stdout: "pipe",
      stderr: "pipe",
    });
    expect(result.exitCode).toBe(1);
    expect(result.stderr.toString()).toContain("No Airbnb calendars are configured");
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
