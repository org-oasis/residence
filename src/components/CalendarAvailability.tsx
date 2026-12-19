import { useEffect, useMemo, useRef, useState } from "react";
import { DayPicker, labelDayButton, labelGridcell, type DayPickerProps } from "@daypicker/react";
import "@daypicker/react/style.css";
import { ar, enUS, fr } from "@daypicker/react/locale";
import { isSameDay, startOfDay } from "date-fns";
import { useLanguage } from "@/contexts/LanguageContext";
import { useLocalizedHref } from "@/lib/i18n";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { Button } from "@/components/ui/button";
import { calendarConfigured } from "@/services/supabase";
import { useBookings } from "./calendar/useBookings";
import { useAdminGate } from "./calendar/useAdminGate";
import { CalendarSignIn } from "./calendar/CalendarSignIn";
import {
  expandBookingsToDates,
  findBookingForDate,
  formatDateRange,
  getCalendarStartMonth,
  groupBookingsIntoStays,
  isManualBooking,
  splitContiguousRuns,
  toIsoDate,
} from "./calendar/utils";
import type { Booking, BookingRange } from "./calendar/types";
import { BookingDialog } from "./calendar/BookingDialog";
import CustomDayButton, { BookingDayContext } from "./calendar/CustomDayButton";
import AdminPanel from "./calendar/AdminPanel";

const localeMap = { fr, en: enUS, ar } as const;
const localeCodeMap = { fr: "fr-FR", en: "en-US", ar: "ar-EG" } as const;
const ownerDayComponents = { DayButton: CustomDayButton };

interface CalendarAvailabilityProps {
  apartmentId: string;
  apartmentName?: string;
}

type Dialog = { mode: "create"; runs: BookingRange[] } | { mode: "edit"; booking: Booking };

export default function CalendarAvailability({ apartmentId, apartmentName }: CalendarAvailabilityProps) {
  const { language, t } = useLanguage();
  const loc = useLocalizedHref();
  const isDesktop = useMediaQuery("(min-width: 768px)");
  const animate = useMediaQuery("(prefers-reduced-motion: no-preference)");
  const access = useAdminGate();
  const isAdmin = access.owner !== null;

  const [today, setToday] = useState(() => startOfDay(new Date()));
  const [month, setMonth] = useState(today);
  const [selectedDates, setSelectedDates] = useState<Date[]>([]);
  const [dialog, setDialog] = useState<Dialog | null>(null);
  const grid = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const update = () => {
      const next = startOfDay(new Date());
      setToday((previous) => isSameDay(previous, next) ? previous : next);
    };
    const timer = setInterval(update, 60_000);
    document.addEventListener("visibilitychange", update);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", update);
    };
  }, []);

  useEffect(() => {
    if (!isAdmin) {
      setSelectedDates([]);
      setDialog(null);
    }
  }, [isAdmin]);

  const startMonth = useMemo(() => getCalendarStartMonth(today), [today]);
  const maxDate = useMemo(() => new Date(today.getFullYear() + 2, 11, 31), [today]);
  const todayIso = toIsoDate(today);
  const { bookings, loading, error, refresh, createBookingsFromRuns, updateBookingNote, deleteBooking } = useBookings({
    apartmentId,
    owner: access.owner,
    from: toIsoDate(startMonth),
    through: toIsoDate(maxDate),
    today: todayIso,
  });

  const unavailableDates = useMemo(
    () => expandBookingsToDates(bookings, startMonth, maxDate),
    [bookings, startMonth, maxDate],
  );
  const editableBookings = useMemo(
    () => bookings.filter((booking) => isManualBooking(booking) && booking.end_date >= todayIso),
    [bookings, todayIso],
  );
  const unavailableForOwner = useMemo(
    () => isAdmin ? expandBookingsToDates(bookings.filter((booking) => !isManualBooking(booking)), startMonth, maxDate) : [],
    [bookings, isAdmin, startMonth, maxDate],
  );

  // A stay overlapping the visible floor retains its square leading edge.
  const modifiers = useMemo(() => {
    const bookingStart: Date[] = [];
    const bookingEnd: Date[] = [];
    const bookingStandalone: Date[] = [];
    for (const stay of groupBookingsIntoStays(bookings)) {
      if (stay.end < startMonth || stay.start > maxDate) continue;
      if (stay.start >= startMonth && stay.end <= maxDate && isSameDay(stay.start, stay.end)) {
        bookingStandalone.push(stay.start);
      } else {
        if (stay.start >= startMonth) bookingStart.push(stay.start);
        if (stay.end <= maxDate) bookingEnd.push(stay.end);
      }
    }
    return { booked: unavailableDates, bookingStart, bookingEnd, bookingStandalone };
  }, [bookings, maxDate, startMonth, unavailableDates]);

  const localeCode = localeCodeMap[language];
  const locale = localeMap[language];
  const labelBookedDay = (label: string, booked?: boolean) => booked ? `${label}, ${t.apartments.unavailable}` : label;
  const labels: DayPickerProps["labels"] = {
    labelDayButton: (...args) => {
      const localized = locale.labels?.labelDayButton;
      return labelBookedDay((typeof localized === "function" ? localized : labelDayButton)(...args), args[1].booked);
    },
    labelGridcell: (...args) => {
      const localized = locale.labels?.labelGridcell;
      return labelBookedDay((typeof localized === "function" ? localized : labelGridcell)(...args), args[1]?.booked);
    },
  };
  const selectableDates = selectedDates.filter((day) => day >= today && !findBookingForDate(day, bookings));
  const handleBookingClick = (day: Date) => {
    if (day < today) return;
    const booking = findBookingForDate(day, bookings);
    if (booking && isManualBooking(booking)) setDialog({ mode: "edit", booking });
  };

  const sharedProps = {
    disabled: [{ before: today }, ...(isAdmin ? unavailableForOwner : unavailableDates)],
    modifiers,
    modifiersClassNames: {
      booked: isAdmin ? "rdp-booked-admin" : "rdp-booked-public",
      bookingStart: "rdp-booking-start",
      bookingEnd: "rdp-booking-end",
      bookingStandalone: "rdp-booking-standalone",
    },
    locale,
    labels,
    dir: language === "ar" ? "rtl" as const : "ltr" as const,
    weekStartsOn: 1 as const,
    today,
    month: month < startMonth ? startMonth : month,
    onMonthChange: setMonth,
    startMonth,
    endMonth: maxDate,
    showOutsideDays: false,
    fixedWeeks: true,
    animate,
    navLayout: "around" as const,
    captionLayout: "label" as const,
    numberOfMonths: isDesktop ? 3 : 1,
    numerals: (language === "ar" ? "arab" : "latn") as "arab" | "latn",
  };

  return (
    <div className="flex w-full flex-col items-center">
      {apartmentName && (
        <div className="mb-4 text-center">
          <span className="rounded-full border border-secondary/20 bg-secondary px-3 py-1.5 text-sm font-semibold text-secondary-foreground shadow-xs sm:px-4 sm:py-2 sm:text-base">
            {apartmentName}
          </span>
        </div>
      )}

      <div ref={grid} tabIndex={-1} className="rdp-shell mx-auto" dir={language === "ar" ? "rtl" : "ltr"}>
        {loading ? (
          <p role="status" className="py-10 text-center text-sm text-muted-foreground">{t.apartments.loadingCalendar}</p>
        ) : error ? (
          <div className="space-y-3 py-10 text-center">
            <p role="alert"><a className="text-link underline" href={loc("/contact")}>{t.apartments.calendarLoadError}</a></p>
            {calendarConfigured && <Button type="button" variant="outline" onClick={() => {
              grid.current?.focus({ preventScroll: true });
              refresh();
            }}>{t.apartments.calendar.retry}</Button>}
          </div>
        ) : isAdmin ? (
          <BookingDayContext.Provider value={{ bookings, onBookingClick: handleBookingClick }}>
            <DayPicker mode="multiple" selected={selectableDates} onSelect={(dates) => setSelectedDates(dates ?? [])}
              components={ownerDayComponents} {...sharedProps} />
          </BookingDayContext.Provider>
        ) : (
          <DayPicker {...sharedProps} />
        )}
      </div>

      {isAdmin && !loading && !error && (
        <AdminPanel
          bookings={editableBookings}
          selectedDates={selectableDates}
          localeCode={localeCode}
          onClearSelection={() => setSelectedDates([])}
          onCreateBooking={() => setDialog({ mode: "create", runs: splitContiguousRuns(selectableDates) })}
          onEditBooking={(booking) => setDialog({ mode: "edit", booking })}
        />
      )}

      {isAdmin && dialog && (
        <BookingDialog
          open
          mode={dialog.mode}
          booking={dialog.mode === "edit" ? dialog.booking : null}
          rangeSummary={dialog.mode === "create" ? dialog.runs.map((run) => formatDateRange(run.start, run.end, localeCode)).join(" · ") : undefined}
          onClose={() => setDialog(null)}
          onSubmit={async (note) => {
            if (dialog.mode === "edit") {
              await updateBookingNote(dialog.booking.id, note);
            } else {
              await createBookingsFromRuns(dialog.runs, note);
              setSelectedDates([]);
            }
          }}
          onDelete={dialog.mode === "edit" && dialog.booking.start_date >= todayIso
            ? () => deleteBooking(dialog.booking.id) : undefined}
        />
      )}

      {calendarConfigured && <CalendarSignIn access={access} />}
    </div>
  );
}
