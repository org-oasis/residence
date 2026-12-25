/**
 * Reads the Airbnb calendar of each apartment: which feeds exist, how to fetch
 * one, and how its events become booked dates. A feed that is incomplete or
 * invalid throws, so a broken answer is never read as a canceled stay.
 */
export const CALENDARS = [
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
