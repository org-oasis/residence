import { addDays, differenceInCalendarDays, parseISO, startOfDay } from "date-fns";
import type { Booking } from "./types";

export function toIsoDate(date: Date): string {
  const d = startOfDay(date);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function parseIsoDate(iso: string): Date {
  return startOfDay(parseISO(iso));
}

/** Include the three complete calendar months before the current month. */
export function getCalendarStartMonth(today: Date): Date {
  return new Date(today.getFullYear(), today.getMonth() - 3, 1);
}

/**
 * Every day covered by at least one booking, de-duplicated: Airbnb exports
 * reservations and "not available" blocks as separate events that can overlap,
 * so the same day may be claimed by several bookings.
 *
 * `from` clips the result to the visible history window. Past occupied dates
 * can still be displayed while remaining unavailable for selection.
 */
export function expandBookingsToDates(bookings: Booking[], from?: Date, until?: Date): Date[] {
  const seen = new Set<string>();
  const out: Date[] = [];
  const floor = from ? startOfDay(from) : null;
  const ceiling = until ? startOfDay(until) : null;
  for (const booking of bookings) {
    const bookingStart = parseIsoDate(booking.start_date);
    const bookingEnd = parseIsoDate(booking.end_date);
    const start = floor && bookingStart < floor ? floor : bookingStart;
    const end = ceiling && bookingEnd > ceiling ? ceiling : bookingEnd;
    const span = differenceInCalendarDays(end, start);
    for (let i = 0; i <= span; i += 1) {
      const day = addDays(start, i);
      const key = toIsoDate(day);
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(day);
    }
  }
  return out;
}

export function isIsoDate(value: unknown): value is string {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)
    && toIsoDate(parseIsoDate(value)) === value;
}

/**
 * The reservation a row belongs to, or null when it belongs to none. Only
 * qualified sources carry one; a bare `airbnb` or `manual` predates the scheme
 * and stands alone, which keeps unmigrated rows from merging by accident.
 */
export function reservationKey(booking: Booking): string | null {
  const source = booking.source ?? "";
  return source.includes(":") ? source : null;
}

export interface BookingStay {
  start: Date;
  end: Date;
  bookings: Booking[];
}

/**
 * One stay per reservation, in date order. Two rows join only when they carry
 * the same group key AND their dates touch, so consecutive blocked days read as
 * a single unavailable stretch while two guests arriving back to back stay two.
 * A row without a key never joins anything.
 */
export function groupBookingsIntoStays(bookings: Booking[]): BookingStay[] {
  const sorted = bookings
    .map((booking) => ({
      booking,
      start: parseIsoDate(booking.start_date),
      end: parseIsoDate(booking.end_date),
    }))
    .filter((entry) => entry.end >= entry.start)
    .sort((a, b) => a.start.getTime() - b.start.getTime() || a.end.getTime() - b.end.getTime());

  const stays: BookingStay[] = [];
  const latestByGroup = new Map<string, BookingStay>();
  for (const { booking, start, end } of sorted) {
    const source = reservationKey(booking);
    const key = source && JSON.stringify([booking.apartment_id, source]);
    const previous = key ? latestByGroup.get(key) : null;
    if (previous && differenceInCalendarDays(start, previous.end) <= 1) {
      if (end > previous.end) previous.end = end;
      previous.bookings.push(booking);
    } else {
      const stay = { start, end, bookings: [booking] };
      stays.push(stay);
      if (key) latestByGroup.set(key, stay);
    }
  }
  return stays;
}
