#!/usr/bin/env bun
/**
 * Sync Airbnb iCal calendars into the Supabase `bookings` table.
 *
 * Fetch and validate each configured Airbnb iCal export, then upsert by
 * external_uid. Only reservations that have yet to start can be removed as
 * cancellations. Existing reservations are preserved when a feed is
 * incomplete or unexpectedly empty, and manual rows are always left alone.
 *
 * Required env:
 *   SUPABASE_URL         (falls back to VITE_SUPABASE_URL)
 *   SUPABASE_SECRET_KEY  sb_secret_... — server-side only, never in the client
 *   AIRBNB_*_CALENDAR    iCal export URLs; missing ones are skipped
 *
 * Usage: bun scripts/sync-airbnb.mjs [--dry-run]
 */
import { createClient } from "@supabase/supabase-js";

const CALENDARS = [
  { envVar: "AIRBNB_STUDIO_1_CALENDAR", apartmentId: "1" },
  { envVar: "AIRBNB_F2_2_CALENDAR", apartmentId: "2" },
  { envVar: "AIRBNB_F2_3_CALENDAR", apartmentId: "3" },
  { envVar: "AIRBNB_F2_4_CALENDAR", apartmentId: "4" },
  { envVar: "AIRBNB_F2_5_CALENDAR", apartmentId: "5" },
  { envVar: "AIRBNB_F2_6_CALENDAR", apartmentId: "6" },
  { envVar: "AIRBNB_F3_7_CALENDAR", apartmentId: "7" },
];

const DAY_MS = 24 * 60 * 60 * 1000;
const FEED_TIMEOUT_MS = 20_000;
const ALGIERS_DATE = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Africa/Algiers",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export function residenceDate(now = new Date()) {
  const parts = ALGIERS_DATE.formatToParts(now);
  const part = (type) => parts.find((entry) => entry.type === type).value;
  return `${part("year")}-${part("month")}-${part("day")}`;
}

/** Unfold RFC 5545 folded lines (continuation lines start with space/tab). */
export function unfoldIcsLines(text) {
  const lines = text.split(/\r\n|\n|\r/);
  const out = [];
  for (const line of lines) {
    if ((line.startsWith(" ") || line.startsWith("\t")) && out.length > 0) {
      out[out.length - 1] += line.slice(1);
    } else {
      out.push(line);
    }
  }
  return out;
}

/** "20260710" or "20260710T120000Z" → "2026-07-10". */
export function icsDateToIso(value) {
  const m = /^(\d{4})(\d{2})(\d{2})(?:T(?:[01]\d|2[0-3])[0-5]\d(?:[0-5]\d|60)Z?)?$/i.exec(value.trim());
  if (!m) return null;
  const iso = `${m[1]}-${m[2]}-${m[3]}`;
  const date = new Date(`${iso}T00:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === iso ? iso : null;
}

/** Shift an ISO date by n days (UTC-safe). */
export function shiftIsoDate(iso, days) {
  const t = Date.parse(`${iso}T00:00:00Z`) + days * DAY_MS;
  return new Date(t).toISOString().slice(0, 10);
}

/**
 * Parse Airbnb events, including bare VEVENT fragments for local callers.
 * Sync requires a complete calendar and rejects an invalid event rather than
 * interpreting its absence as a canceled reservation.
 */
export function parseIcs(text, { requireCalendar = false } = {}) {
  const lines = unfoldIcsLines(text.trim()).filter(Boolean);
  if (requireCalendar && (lines[0]?.toUpperCase() !== "BEGIN:VCALENDAR" || lines.at(-1)?.toUpperCase() !== "END:VCALENDAR")) {
    throw new Error("incomplete iCal document");
  }

  const events = [];
  const components = [];
  let current = null;
  for (const [index, line] of lines.entries()) {
    const colon = line.indexOf(":");
    if (colon < 1) throw new Error("invalid iCal content line");
    const name = line.slice(0, colon).split(";")[0].toUpperCase();
    const value = line.slice(colon + 1);
    const parent = components.at(-1);

    if (name === "BEGIN") {
      const component = value.toUpperCase();
      if (component === "VCALENDAR" && index !== 0) throw new Error("unexpected iCal calendar");
      if (component === "VEVENT") {
        if (parent && parent !== "VCALENDAR") throw new Error("invalid iCal event nesting");
        current = {};
      }
      components.push(component);
    } else if (name === "END") {
      if (!parent || parent !== value.toUpperCase()) throw new Error("unmatched iCal component");
      if (parent === "VEVENT") {
        if (!current?.startDate || !current?.endDateExclusive) throw new Error("invalid iCal event dates");
        if (requireCalendar && (!current.uid || current.startDate >= current.endDateExclusive)) {
          throw new Error("invalid iCal reservation");
        }
        events.push(current);
        current = null;
      }
      components.pop();
    } else if (parent === "VEVENT") {
      if (name === "UID") current.uid = value.trim();
      if (name === "DTSTART") current.startDate = icsDateToIso(value);
      if (name === "DTEND") current.endDateExclusive = icsDateToIso(value);
      if (name === "SUMMARY") current.summary = value.trim();
    }
  }
  if (components.length) throw new Error("unfinished iCal component");
  return events;
}

/**
 * Map iCal events to `bookings` rows. iCal DTEND is exclusive (checkout day)
 * while the site's end_date is the last blocked day, hence the -1 day shift.
 * Events already fully in the past are skipped.
 */
export function buildRows(apartmentId, events, todayIso) {
  const rows = new Map();
  for (const event of events) {
    const endDate = shiftIsoDate(event.endDateExclusive, -1);
    if (endDate < event.startDate || endDate < todayIso) continue;
    const uid = event.uid ?? `${event.startDate}_${event.endDateExclusive}`;
    // Store the kind of block without importing the feed's guest details.
    const isBlock = /not available/i.test(event.summary ?? "");
    const externalUid = `airbnb:${apartmentId}:${uid}`;
    const previous = rows.get(externalUid);
    if (previous) {
      if (previous.start_date !== event.startDate || previous.end_date !== endDate) {
        throw new Error("conflicting iCal events share a reservation identifier");
      }
      continue;
    }
    rows.set(externalUid, {
      apartment_id: apartmentId,
      start_date: event.startDate,
      end_date: endDate,
      note: isBlock ? "Airbnb — Not available" : "Airbnb — Reserved",
      // One pill per event, including separate adjacent unavailable blocks.
      source: externalUid,
      external_uid: externalUid,
    });
  }
  return [...rows.values()];
}

export async function fetchIcs(url) {
  const signal = AbortSignal.timeout(FEED_TIMEOUT_MS);
  let response;
  try {
    response = await fetch(url, { redirect: "follow", signal });
  } catch {
    // Fetch errors may include the private calendar URL.
    throw new Error(signal.aborted ? "iCal request timed out" : "could not reach iCal feed");
  }
  if (!response.ok) throw new Error(`iCal feed returned HTTP ${response.status}`);
  try {
    return await response.text();
  } catch {
    throw new Error(signal.aborted ? "iCal request timed out" : "could not read iCal feed");
  }
}

export async function syncApartment(supabase, apartmentId, icsText, todayIso, dryRun) {
  const rows = buildRows(apartmentId, parseIcs(icsText, { requireCalendar: true }), todayIso);
  const keptUids = new Set(rows.map((row) => row.external_uid));

  const { data: existing, error: selectError } = await supabase
    .from("bookings")
    .select("id, external_uid, start_date, end_date")
    .eq("apartment_id", apartmentId)
    .like("source", "airbnb%")
    .gte("end_date", todayIso);
  if (selectError) throw new Error(`select failed: ${selectError.message}`);

  const staleIds = (existing ?? [])
    .filter((row) => row.start_date > todayIso && row.external_uid && !keptUids.has(row.external_uid))
    .map((row) => row.id);
  if (rows.length === 0 && staleIds.length > 0) {
    throw new Error("empty iCal snapshot with future reservations on record; verify the feed before clearing them");
  }

  console.log(
    `  apartment ${apartmentId}: ${rows.length} busy range(s) in feed, ` +
      `${staleIds.length} stale row(s) to remove`,
  );
  if (dryRun) {
    for (const row of rows) console.log(`    keep ${row.start_date} → ${row.end_date}`);
    return;
  }

  if (rows.length > 0) {
    const { error: upsertError } = await supabase
      .from("bookings")
      .upsert(rows, { onConflict: "external_uid" });
    if (upsertError) throw new Error(`upsert failed: ${upsertError.message}`);
  }
  if (staleIds.length > 0) {
    const { error: deleteError } = await supabase
      .from("bookings")
      .delete()
      .eq("apartment_id", apartmentId)
      .like("source", "airbnb%")
      .gt("start_date", todayIso)
      .in("id", staleIds);
    if (deleteError) throw new Error(`delete failed: ${deleteError.message}`);
  }
}

async function main() {
  const dryRun = process.argv.includes("--dry-run");
  const url = process.env.SUPABASE_URL ?? process.env.VITE_SUPABASE_URL;
  const secretKey = process.env.SUPABASE_SECRET_KEY;
  if (!url || !secretKey) {
    console.error("Missing SUPABASE_URL (or VITE_SUPABASE_URL) / SUPABASE_SECRET_KEY.");
    process.exit(1);
  }
  if (!CALENDARS.some(({ envVar }) => process.env[envVar]?.trim())) {
    console.error("No Airbnb calendars are configured.");
    process.exit(1);
  }

  const supabase = createClient(url, secretKey, { auth: { persistSession: false } });
  const todayIso = residenceDate();
  const failures = [];
  let synced = 0;

  for (const { envVar, apartmentId } of CALENDARS) {
    const icalUrl = process.env[envVar]?.trim();
    if (!icalUrl) {
      console.log(`- ${envVar} not set, skipping apartment ${apartmentId}`);
      continue;
    }
    console.log(`- syncing apartment ${apartmentId} (${envVar})${dryRun ? " [dry-run]" : ""}`);
    try {
      const icsText = await fetchIcs(icalUrl);
      await syncApartment(supabase, apartmentId, icsText, todayIso, dryRun);
      synced += 1;
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      console.error(`  FAILED apartment ${apartmentId}: ${message}`);
      failures.push(apartmentId);
    }
  }

  console.log(`Done: ${synced} calendar(s) synced, ${failures.length} failure(s).`);
  if (failures.length > 0) process.exit(1);
}

if (import.meta.main) {
  await main();
}
