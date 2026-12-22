import { useEffect, useState } from "react";
import { calendarConfigured, getPublicCalendarClient } from "@/services/supabase";
import type { Booking } from "./types";
import { isIsoDate } from "./utils";

const PUBLIC_COLUMNS = "id,apartment_id,start_date,end_date,source";
const EMPTY_BOOKINGS: Booking[] = [];
const TIMEOUT_MS = 12_000;

type BookingScope = {
  apartmentId: string;
  from: string;
  through: string;
  today: string;
};

type Snapshot = BookingScope & {
  version: number;
  bookings: Booking[] | null;
};

function readRows(value: unknown, apartmentId: string): Booking[] {
  if (!Array.isArray(value)) throw new Error("Invalid booking response");
  const ids = new Set<string>();
  return value.map((value: unknown) => {
    if (typeof value !== "object" || value === null) throw new Error("Invalid booking row");
    const row = value as Record<string, unknown>;
    if (typeof row.id !== "string" || !row.id || ids.has(row.id) || row.apartment_id !== apartmentId
      || !isIsoDate(row.start_date) || !isIsoDate(row.end_date) || row.end_date < row.start_date
      || (row.source !== null && typeof row.source !== "string")) {
      throw new Error("Invalid booking row");
    }
    ids.add(row.id);
    return {
      id: row.id,
      apartment_id: apartmentId,
      start_date: row.start_date,
      end_date: row.end_date,
      source: row.source,
    };
  });
}

export function useBookings({ apartmentId, from, through, today }: BookingScope) {
  const [version, setVersion] = useState(0);
  const [state, setState] = useState<Snapshot | null>(null);

  useEffect(() => {
    if (!calendarConfigured) return;
    const controller = new AbortController();
    const settle = (bookings: Booking[] | null) => {
      if (!controller.signal.aborted) {
        setState({ apartmentId, from, through, today, version, bookings });
      }
    };
    const timer = setTimeout(() => {
      settle(null);
      controller.abort();
    }, TIMEOUT_MS);
    void (async () => {
      try {
        const { data, error, count } = await getPublicCalendarClient().from("bookings")
          .select(PUBLIC_COLUMNS, { count: "exact" })
          .eq("apartment_id", apartmentId)
          .gte("end_date", from)
          .lte("start_date", through)
          .order("start_date", { ascending: true })
          .order("id", { ascending: true })
          .abortSignal(controller.signal);
        if (controller.signal.aborted) return;
        // Never show partial availability if a server response was truncated.
        if (error || !data || (count !== null && count !== data.length)) throw new Error("Incomplete availability");
        settle(readRows(data, apartmentId));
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
  }, [apartmentId, from, through, today, version]);

  // Check the scope during render. Effects run later, so deriving it from the
  // request prevents prior dates flashing on route changes.
  const current = state?.version === version && state.apartmentId === apartmentId
    && state.from === from && state.through === through && state.today === today
    ? state : null;
  const bookings = current?.bookings ?? EMPTY_BOOKINGS;
  const refresh = () => setVersion((value) => value + 1);

  return {
    bookings,
    loading: calendarConfigured && current === null,
    error: !calendarConfigured || current?.bookings === null,
    refresh,
  };
}
