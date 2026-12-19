import { useEffect, useState } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { calendarConfigured, getPublicCalendarClient } from "@/services/supabase";
import type { Booking, BookingRange } from "./types";
import { isIsoDate, toIsoDate } from "./utils";

const PUBLIC_COLUMNS = "id,apartment_id,start_date,end_date,source";
const ADMIN_COLUMNS = `${PUBLIC_COLUMNS},note`;
const EMPTY_BOOKINGS: Booking[] = [];
const TIMEOUT_MS = 12_000;

type BookingScope = {
  apartmentId: string;
  owner: SupabaseClient | null;
  from: string;
  through: string;
  today: string;
};

type Snapshot = BookingScope & {
  version: number;
  bookings: Booking[] | null;
};

function readRows(value: unknown, apartmentId: string, withNotes: boolean): Booking[] {
  if (!Array.isArray(value)) throw new Error("Invalid booking response");
  const ids = new Set<string>();
  return value.map((value: unknown) => {
    if (typeof value !== "object" || value === null) throw new Error("Invalid booking row");
    const row = value as Record<string, unknown>;
    if (typeof row.id !== "string" || !row.id || ids.has(row.id) || row.apartment_id !== apartmentId
      || !isIsoDate(row.start_date) || !isIsoDate(row.end_date) || row.end_date < row.start_date
      || (row.source !== null && typeof row.source !== "string")
      || (withNotes && row.note !== null && typeof row.note !== "string")) {
      throw new Error("Invalid booking row");
    }
    ids.add(row.id);
    return {
      id: row.id,
      apartment_id: apartmentId,
      start_date: row.start_date,
      end_date: row.end_date,
      source: row.source,
      ...(withNotes && typeof row.note === "string" ? { note: row.note } : {}),
    };
  });
}

export function useBookings({ apartmentId, owner, from, through, today }: BookingScope) {
  const [version, setVersion] = useState(0);
  const [state, setState] = useState<Snapshot | null>(null);

  useEffect(() => {
    if (!calendarConfigured) return;
    const controller = new AbortController();
    const settle = (bookings: Booking[] | null) => {
      if (!controller.signal.aborted) {
        setState({ apartmentId, owner, from, through, today, version, bookings });
      }
    };
    const timer = setTimeout(() => {
      settle(null);
      controller.abort();
    }, TIMEOUT_MS);
    void (async () => {
      try {
        const client = owner ?? getPublicCalendarClient();
        const { data, error, count } = await client.from("bookings")
          .select(owner ? ADMIN_COLUMNS : PUBLIC_COLUMNS, { count: "exact" })
          .eq("apartment_id", apartmentId)
          .gte("end_date", from)
          .lte("start_date", through)
          .order("start_date", { ascending: true })
          .order("id", { ascending: true })
          .abortSignal(controller.signal);
        if (controller.signal.aborted) return;
        // Never show partial availability if a server response was truncated.
        if (error || !data || (count !== null && count !== data.length)) throw new Error("Incomplete availability");
        settle(readRows(data, apartmentId, Boolean(owner)));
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
  }, [apartmentId, owner, from, through, today, version]);

  // Check the scope during render. Effects run later, so deriving it from the
  // request prevents prior dates or private notes flashing on route/auth changes.
  const current = state?.version === version && state.apartmentId === apartmentId
    && state.owner === owner && state.from === from && state.through === through && state.today === today
    ? state : null;
  const bookings = current?.bookings ?? EMPTY_BOOKINGS;
  const refresh = () => setVersion((value) => value + 1);

  const createBookingsFromRuns = async (runs: BookingRange[], note: string) => {
    if (!owner || !current?.bookings || runs.length === 0 || note.length > 200) throw new Error("Invalid booking");
    const source = `manual:${crypto.randomUUID()}`;
    const rows = runs.map((run) => ({
      apartment_id: apartmentId,
      start_date: toIsoDate(run.start),
      end_date: toIsoDate(run.end),
      note: note.trim() || null,
      source,
    }));
    if (rows.some((row) => !isIsoDate(row.start_date) || !isIsoDate(row.end_date)
      || row.start_date < today || row.end_date > through || row.end_date < row.start_date
      || bookings.some((booking) => booking.start_date <= row.end_date && booking.end_date >= row.start_date))) {
      throw new Error("Invalid booking range");
    }
    const { error } = await owner.from("bookings").insert(rows);
    if (error) throw new Error("Booking could not be saved");
    refresh();
  };

  const changeBooking = async (id: string, note?: string) => {
    if (!owner || !current?.bookings || (note !== undefined && note.length > 200)) throw new Error("Invalid booking");
    const table = owner.from("bookings");
    const mutation = note === undefined ? table.delete() : table.update({ note: note.trim() || null });
    const { error, data } = await mutation
      .eq("id", id)
      .eq("apartment_id", apartmentId)
      .gte(note === undefined ? "start_date" : "end_date", today)
      .or("source.eq.manual,source.like.manual:*")
      .select("id")
      .maybeSingle();
    if (error || data?.id !== id) throw new Error("Booking could not be changed");
    refresh();
  };

  return {
    bookings,
    loading: calendarConfigured && current === null,
    error: !calendarConfigured || current?.bookings === null,
    refresh,
    createBookingsFromRuns,
    updateBookingNote: (id: string, note: string) => changeBooking(id, note),
    deleteBooking: (id: string) => changeBooking(id),
  };
}
