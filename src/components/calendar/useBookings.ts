import { useEffect, useState } from "react";
import { CALENDAR_URL } from "@/lib/site-url";
import type { Booking } from "./types";
import { isIsoDate } from "./utils";

const EMPTY_BOOKINGS: Booking[] = [];
const TIMEOUT_MS = 12_000;
/** The server checks Airbnb every 10 minutes. After a day without news, a booked date could look free. */
const MAX_AGE_MS = 24 * 60 * 60 * 1000;

type Snapshot = {
  apartmentId: string;
  today: string;
  version: number;
  bookings: Booking[] | null;
};

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null;

/** Refuses the whole file when it is too old or one row is wrong: a missing stay would look free. */
export function readBookings(file: unknown, apartmentId: string, now = Date.now()): Booking[] {
  if (!isRecord(file) || file.apartment_id !== apartmentId || !Array.isArray(file.bookings)) {
    throw new Error("Invalid calendar file");
  }
  const updatedAt = typeof file.updated_at === "string" ? Date.parse(file.updated_at) : Number.NaN;
  if (!(now - updatedAt <= MAX_AGE_MS)) throw new Error("Outdated calendar file");
  const ids = new Set<string>();
  return file.bookings.map((row: unknown) => {
    if (!isRecord(row) || typeof row.id !== "string" || !row.id || ids.has(row.id)
      || !isIsoDate(row.start_date) || !isIsoDate(row.end_date) || row.end_date < row.start_date) {
      throw new Error("Invalid booking row");
    }
    ids.add(row.id);
    return { id: row.id, apartment_id: apartmentId, start_date: row.start_date, end_date: row.end_date };
  });
}

/** The booked dates scripts/sync-calendar.mjs copied from Airbnb. Read again when the day changes. */
export function useBookings(apartmentId: string, today: string) {
  const [version, setVersion] = useState(0);
  const [state, setState] = useState<Snapshot | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const settle = (bookings: Booking[] | null) => {
      if (!controller.signal.aborted) setState({ apartmentId, today, version, bookings });
    };
    const timer = setTimeout(() => {
      settle(null);
      controller.abort();
    }, TIMEOUT_MS);
    void (async () => {
      try {
        const response = await fetch(`${CALENDAR_URL}/${apartmentId}.json`, { signal: controller.signal });
        if (!response.ok) throw new Error("Calendar file unavailable");
        settle(readBookings(await response.json(), apartmentId));
      } catch {
        settle(null);
      } finally {
        clearTimeout(timer);
      }
    })();
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [apartmentId, today, version]);

  // Check the scope during render. Effects run later, so deriving it from the
  // request prevents prior dates flashing on route changes.
  const current = state?.version === version && state.apartmentId === apartmentId && state.today === today ? state : null;

  return {
    bookings: current?.bookings ?? EMPTY_BOOKINGS,
    loading: current === null,
    error: current !== null && current.bookings === null,
    refresh: () => setVersion((value) => value + 1),
  };
}
