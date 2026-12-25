#!/usr/bin/env bun
/**
 * Copies the booked dates of each apartment from Airbnb into one small file per
 * apartment, which the calendar of the site reads (src/components/calendar).
 *
 * It runs every 10 minutes on the owner's server, which also serves the files
 * (infra/calendar). Airbnb forgets past stays, so the files keep them for as long
 * as the calendar shows them. A feed that fails or looks wrong leaves its file as
 * it is, and `updated_at` tells the calendar how old the dates are.
 *
 * Required env: AIRBNB_*_CALENDAR, the private iCal address of each apartment.
 *
 * Usage: bun scripts/sync-calendar.mjs <folder>
 */
import { createHash } from "node:crypto";
import { readFile, rename, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { CALENDARS, buildRows, fetchIcs, icsDateToIso, parseIcs, residenceDate } from "./airbnb-feed.mjs";

/** The calendar shows three past months. One more covers visitors whose month changes later. */
const HISTORY_MONTHS = 4;

/** An empty calendar can be a fault at Airbnb or a real cancellation. It is believed once it lasts. */
const EMPTY_FEED_WAIT_MS = 6 * 60 * 60 * 1000;

/** Tells two stays apart without publishing Airbnb's own identifier. */
export const bookingId = (externalUid) => createHash("sha256").update(externalUid).digest("hex").slice(0, 16);

/** The first day of the oldest month the files keep. */
export function historyStart(today) {
  const [year, month] = today.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1 - HISTORY_MONTHS, 1)).toISOString().slice(0, 10);
}

/** What the feed says, and the saved stays it no longer sends because they have started or ended. */
export function reconcile(saved, current, today) {
  const inFeed = new Set(current.map(({ id }) => id));
  const floor = historyStart(today);
  const kept = saved.filter(({ id, start_date, end_date }) => !inFeed.has(id) && start_date <= today && end_date >= floor);
  return [...kept, ...current].sort((a, b) => a.start_date.localeCompare(b.start_date) || a.id.localeCompare(b.id));
}

const isDate = (value) => typeof value === "string" && icsDateToIso(value.replaceAll("-", "")) === value;
const isBooking = (row) => typeof row?.id === "string" && isDate(row.start_date) && isDate(row.end_date) && row.start_date <= row.end_date;

async function readSaved(path, apartmentId) {
  let content;
  try {
    content = await readFile(path, "utf8");
  } catch (error) {
    if (error.code === "ENOENT") return { bookings: [], updated_at: null };
    throw error;
  }
  let file;
  try {
    file = JSON.parse(content);
  } catch {
    throw new Error("the saved file is damaged");
  }
  if (file?.apartment_id !== apartmentId || !Number.isFinite(Date.parse(file.updated_at)) || !Array.isArray(file.bookings) || !file.bookings.every(isBooking)) {
    throw new Error("the saved file is damaged");
  }
  return file;
}

/** Readers get the old file or the new one, never half of it. */
async function replaceFile(path, content) {
  const draft = `${path}.new`;
  await writeFile(draft, content);
  await rename(draft, path);
}

async function syncApartment({ path, apartmentId, ics, now }) {
  const today = residenceDate(now);
  const saved = await readSaved(path, apartmentId);
  const current = buildRows(apartmentId, parseIcs(ics, { requireCalendar: true }), today)
    .map(({ external_uid, start_date, end_date }) => ({ id: bookingId(external_uid), start_date, end_date }));
  const clearsStays = current.length === 0 && saved.bookings.some(({ start_date }) => start_date > today);
  if (clearsStays && now.getTime() - Date.parse(saved.updated_at) < EMPTY_FEED_WAIT_MS) {
    throw new Error("Airbnb sent an empty calendar while future stays are saved; believed if it lasts 6 hours");
  }
  const bookings = reconcile(saved.bookings, current, today);
  await replaceFile(path, `${JSON.stringify({ apartment_id: apartmentId, updated_at: now.toISOString(), bookings })}\n`);
  return { current: current.length, kept: bookings.length - current.length };
}

/** Updates every apartment it can. Returns the ones that failed. */
export async function syncCalendars({ folder, calendars, now = new Date(), fetchFeed = fetchIcs, log = console.log }) {
  const failed = [];
  for (const { apartmentId, url } of calendars) {
    try {
      const ics = await fetchFeed(url);
      const { current, kept } = await syncApartment({ path: join(folder, `${apartmentId}.json`), apartmentId, ics, now });
      log(`Apartment ${apartmentId}: ${current} from Airbnb, ${kept} kept from before.`);
    } catch (error) {
      log(`Apartment ${apartmentId}: FAILED, its file is unchanged: ${error instanceof Error ? error.message : error}`);
      failed.push(apartmentId);
    }
  }
  return failed;
}

async function main() {
  const folder = process.argv[2];
  if (!folder) throw new Error("Name the folder of the calendar files: bun scripts/sync-calendar.mjs <folder>");
  const calendars = CALENDARS.map(({ envVar, apartmentId }) => ({ envVar, apartmentId, url: process.env[envVar]?.trim() }));
  const missing = calendars.filter(({ url }) => !url).map(({ envVar }) => envVar);
  if (missing.length > 0) throw new Error(`Set the Airbnb calendar addresses that are missing: ${missing.join(", ")}`);
  const failed = await syncCalendars({ folder, calendars });
  if (failed.length > 0) throw new Error(`${failed.length} calendar(s) not updated: ${failed.join(", ")}`);
}

if (import.meta.main) {
  try {
    await main();
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
}
