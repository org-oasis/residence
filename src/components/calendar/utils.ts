import { addDays, differenceInCalendarDays, parseISO, startOfDay } from "date-fns";
import type { Booking } from "./types";

export function toIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function parseIsoDate(iso: string): Date {
  return startOfDay(parseISO(iso));
}

/** Include the three complete calendar months before the current month. */
export function getCalendarStartMonth(today: Date): Date {
  return new Date(today.getFullYear(), today.getMonth() - 3, 1);
}

/** Index local days once for DayPicker. A stay clipped by the window keeps its square edge. */
export function getBookingDays(bookings: Booking[], from?: Date, until?: Date) {
  const booked = new Set<string>();
  const bookingStart = new Set<string>();
  const bookingEnd = new Set<string>();
  const bookingStandalone = new Set<string>();
  const floor = from ? startOfDay(from) : null;
  const ceiling = until ? startOfDay(until) : null;
  for (const stay of groupBookingsIntoStays(bookings)) {
    const start = floor && stay.start < floor ? floor : stay.start;
    const end = ceiling && stay.end > ceiling ? ceiling : stay.end;
    if (start > end) continue;

    // Count calendar days: in some time zones a day can start at 01:00.
    const span = differenceInCalendarDays(end, start);
    for (let offset = 0; offset <= span; offset++) {
      booked.add(toIsoDate(addDays(start, offset)));
    }
    if (stay.start.getTime() === stay.end.getTime()) {
      bookingStandalone.add(toIsoDate(stay.start));
    } else {
      if (!floor || stay.start >= floor) bookingStart.add(toIsoDate(stay.start));
      if (!ceiling || stay.end <= ceiling) bookingEnd.add(toIsoDate(stay.end));
    }
  }
  return { booked, bookingStart, bookingEnd, bookingStandalone };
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
