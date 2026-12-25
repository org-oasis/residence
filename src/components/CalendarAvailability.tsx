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
import { getBookingDays, getCalendarStartMonth, toIsoDate } from "./calendar/utils";

const localeMap = { fr, en: enUS, ar } as const;

const matchesDay = (days: ReadonlySet<string>) => (date: Date) => days.has(toIsoDate(date));

interface CalendarAvailabilityProps {
  apartmentId: string;
  apartmentName?: string;
}

export default function CalendarAvailability({ apartmentId, apartmentName }: CalendarAvailabilityProps) {
  const { language, t } = useLanguage();
  const loc = useLocalizedHref();
  const isDesktop = useMediaQuery("(min-width: 768px)");
  const animate = useMediaQuery("(prefers-reduced-motion: no-preference)");

  const [today, setToday] = useState(() => startOfDay(new Date()));
  const [month, setMonth] = useState(today);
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

  const startMonth = useMemo(() => getCalendarStartMonth(today), [today]);
  const maxDate = useMemo(() => new Date(today.getFullYear() + 2, 11, 31), [today]);
  const { bookings, loading, error, refresh } = useBookings({
    apartmentId,
    from: toIsoDate(startMonth),
    through: toIsoDate(maxDate),
    today: toIsoDate(today),
  });

  const modifiers = useMemo(() => {
    const days = getBookingDays(bookings, startMonth, maxDate);
    return {
      booked: matchesDay(days.booked),
      bookingStart: matchesDay(days.bookingStart),
      bookingEnd: matchesDay(days.bookingEnd),
      bookingStandalone: matchesDay(days.bookingStandalone),
    };
  }, [bookings, startMonth, maxDate]);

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

  const sharedProps = {
    disabled: [{ before: today }, modifiers.booked],
    modifiers,
    modifiersClassNames: {
      booked: "rdp-booked-public",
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
        ) : (
          <DayPicker {...sharedProps} />
        )}
      </div>
    </div>
  );
}
