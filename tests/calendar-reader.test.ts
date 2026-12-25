import { describe, expect, test } from "bun:test";
import { readBookings } from "../src/components/calendar/useBookings";

const row = { id: "a", start_date: "2026-12-24", end_date: "2026-12-26" };
const NOW = Date.parse("2026-12-19T12:00:00Z");
const at = (hours: number) => new Date(NOW + hours * 60 * 60 * 1000).toISOString();
const file = (bookings: unknown, apartment_id: unknown = "3", updated_at: unknown = at(0)) => ({ apartment_id, updated_at, bookings });

describe("reading the booked dates of an apartment", () => {
  test("accepts the file of the apartment, and an apartment with no booking", () => {
    expect(readBookings(file([row]), "3", NOW)).toEqual([{ ...row, apartment_id: "3" }]);
    expect(readBookings(file([]), "3", NOW)).toEqual([]);
  });

  test("accepts dates checked within a day, also when the visitor's clock is late", () => {
    for (const hours of [-24, -1, 3]) expect(readBookings(file([row], "3", at(hours)), "3", NOW)).toHaveLength(1);
  });

  test.each([
    ["the file of another apartment", file([row], "4")],
    ["a page instead of a file", "<p>Not found</p>"],
    ["nothing", null],
    ["no list", file(undefined)],
    ["dates nobody checked for more than a day", file([row], "3", at(-24.1))],
    ["dates without the time of the last check", file([row], "3", null)],
    ["an impossible date", file([{ ...row, start_date: "2026-11-31" }])],
    ["an end before the start", file([{ ...row, end_date: "2026-12-23" }])],
    ["the same stay twice", file([row, row])],
    ["a stay without an identifier", file([{ ...row, id: "" }])],
    ["one damaged row among good ones", file([row, null])],
  ])("refuses %s, so no booked date looks free", (_reason, value) => {
    expect(() => readBookings(value, "3", NOW)).toThrow();
  });
});
