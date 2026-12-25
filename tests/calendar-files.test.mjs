import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { mkdtemp, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { bookingId, historyStart, reconcile, syncCalendars } from "../scripts/sync-calendar.mjs";

const TODAY = "2026-12-19";
const NOW = new Date(`${TODAY}T12:00:00Z`);
const hoursAgo = (hours) => new Date(NOW.getTime() - hours * 60 * 60 * 1000).toISOString();
const BEGIN = "BEGIN:VCALENDAR\r\nVERSION:2.0\r\n";
const END = "END:VCALENDAR\r\n";
const event = (uid, start, end) =>
  `BEGIN:VEVENT\r\nUID:${uid}\r\nSUMMARY:Reserved\r\nDESCRIPTION:Phone 0000\r\nDTSTART;VALUE=DATE:${start}\r\nDTEND;VALUE=DATE:${end}\r\nEND:VEVENT\r\n`;
const feed = (...events) => `${BEGIN}${events.join("")}${END}`;
const saved = (uid, start_date, end_date) => ({ id: bookingId(`airbnb:1:${uid}`), start_date, end_date });

let folder;
beforeEach(async () => { folder = await mkdtemp(join(tmpdir(), "calendar-files-")); });
afterEach(async () => { await rm(folder, { recursive: true, force: true }); });

const save = (apartment, bookings, updated_at = hoursAgo(0.2)) =>
  writeFile(join(folder, `${apartment}.json`), JSON.stringify({ apartment_id: apartment, updated_at, bookings }));
const read = async (apartment) => JSON.parse(await readFile(join(folder, `${apartment}.json`), "utf8"));
const run = (feeds) => syncCalendars({
  folder,
  now: NOW,
  calendars: Object.keys(feeds).map((apartmentId) => ({ apartmentId, url: apartmentId })),
  fetchFeed: async (apartmentId) => {
    if (feeds[apartmentId] instanceof Error) throw feeds[apartmentId];
    return feeds[apartmentId];
  },
  log: () => {},
});

describe("booked dates in files", () => {
  test("a new booking on Airbnb appears, with its dates and nothing about the guest", async () => {
    expect(await run({ 1: feed(event("new@airbnb", "20261224", "20261227")) })).toEqual([]);
    expect(await read("1")).toEqual({
      apartment_id: "1",
      updated_at: NOW.toISOString(),
      bookings: [{ id: bookingId("airbnb:1:new@airbnb"), start_date: "2026-12-24", end_date: "2026-12-26" }],
    });
    expect(await readFile(join(folder, "1.json"), "utf8")).not.toMatch(/airbnb|Reserved|Phone/);
  });

  test("changed dates replace the old ones, and a canceled future stay disappears", async () => {
    await save("1", [saved("moved", "2026-12-21", "2026-12-23"), saved("canceled", "2026-12-28", "2026-12-30")]);
    await run({ 1: feed(event("moved", "20261222", "20261226")) });
    expect((await read("1")).bookings).toEqual([saved("moved", "2026-12-22", "2026-12-25")]);
  });

  test("keeps past and started stays that Airbnb no longer sends, until they leave the calendar", async () => {
    const past = saved("past", "2026-10-02", "2026-10-05");
    const started = saved("started", "2026-12-18", "2026-12-20");
    const sameDay = saved("same-day", TODAY, TODAY);
    await save("1", [saved("old", "2026-07-20", "2026-07-31"), past, started, sameDay]);
    await run({ 1: feed(event("next", "20261224", "20261225")) });
    expect((await read("1")).bookings).toEqual([past, started, sameDay, saved("next", "2026-12-24", "2026-12-24")]);
  });

  test.each([
    ["a feed cut short", `${BEGIN}${event("a", "20261224", "20261225")}`],
    ["an impossible date", feed(event("a", "20261131", "20261222"))],
    ["an empty feed while stays are saved", feed()],
    ["a feed that does not answer", new Error("iCal request timed out")],
  ])("keeps the saved dates after %s, and still updates the other apartments", async (_reason, broken) => {
    const upcoming = saved("upcoming", "2026-12-21", "2026-12-27");
    await save("1", [upcoming]);
    expect(await run({ 1: broken, 2: feed(event("ok", "20261224", "20261225")) })).toEqual(["1"]);
    // The date of the last good check stays too, so the calendar knows how old the dates are.
    expect(await read("1")).toEqual({ apartment_id: "1", updated_at: hoursAgo(0.2), bookings: [upcoming] });
    expect((await read("2")).bookings).toHaveLength(1);
  });

  test("an empty calendar is believed once it has lasted 6 hours: the last stay was canceled", async () => {
    const past = saved("past", "2026-12-01", "2026-12-03");
    await save("1", [past, saved("canceled", "2026-12-21", "2026-12-27")], hoursAgo(5.9));
    expect(await run({ 1: feed() })).toEqual(["1"]);
    await save("1", [past, saved("canceled", "2026-12-21", "2026-12-27")], hoursAgo(6));
    expect(await run({ 1: feed() })).toEqual([]);
    expect(await read("1")).toEqual({ apartment_id: "1", updated_at: NOW.toISOString(), bookings: [past] });
  });

  test("an apartment without any booking gets an empty list, so its calendar opens", async () => {
    expect(await run({ 1: feed() })).toEqual([]);
    expect(await read("1")).toEqual({ apartment_id: "1", updated_at: NOW.toISOString(), bookings: [] });
  });

  test("refuses a damaged saved file instead of losing its history", async () => {
    for (const content of [
      "{", "[]", '{"apartment_id":"1","bookings":[]}',
      `{"apartment_id":"2","updated_at":"${hoursAgo(1)}","bookings":[]}`,
      `{"apartment_id":"1","updated_at":"${hoursAgo(1)}","bookings":[{"id":"x"}]}`,
    ]) {
      await writeFile(join(folder, "1.json"), content);
      expect(await run({ 1: feed(event("a", "20261224", "20261225")) })).toEqual(["1"]);
      expect(await readFile(join(folder, "1.json"), "utf8")).toBe(content);
    }
  });

  test("the same bookings give the same file, whatever their order in the feed", async () => {
    const [a, b] = [event("a", "20261224", "20261225"), event("b", "20261227", "20261229")];
    await run({ 1: feed(a, b) });
    const first = await readFile(join(folder, "1.json"), "utf8");
    await run({ 1: feed(b, a) });
    expect(await readFile(join(folder, "1.json"), "utf8")).toBe(first);
    expect(await readdir(folder)).toEqual(["1.json"]);
  });
});

test("the history covers the three past months the calendar shows, in every time zone", () => {
  expect(historyStart("2026-12-19")).toBe("2026-08-01");
  expect(historyStart("2027-01-01")).toBe("2026-09-01");
  expect(historyStart("2027-04-30")).toBe("2026-12-01");
});

test("reconciling changes neither of its inputs", () => {
  const previous = Object.freeze([Object.freeze(saved("past", "2026-12-01", "2026-12-02"))]);
  const current = Object.freeze([Object.freeze(saved("next", "2026-12-24", "2026-12-25"))]);
  expect(reconcile(previous, current, TODAY)).toEqual([...previous, ...current]);
});

test("a run with no calendar set up fails and names what is missing, never a private address", () => {
  const script = fileURLToPath(new URL("../scripts/sync-calendar.mjs", import.meta.url));
  const start = (env, ...args) => Bun.spawnSync({ cmd: [process.execPath, "--no-env-file", script, ...args], env, stdout: "pipe", stderr: "pipe" });
  const none = start({}, folder);
  expect([none.exitCode, none.stderr.toString()]).toEqual([1, expect.stringContaining("AIRBNB_STUDIO_1_CALENDAR")]);
  const partial = start({ AIRBNB_STUDIO_1_CALENDAR: "https://feed.example.test/private.ics" }, folder);
  expect(partial.exitCode).toBe(1);
  expect(partial.stderr.toString()).toContain("AIRBNB_F3_7_CALENDAR");
  expect(partial.stderr.toString()).not.toContain("private.ics");
  expect(start({}).stderr.toString()).toContain("folder");
});
