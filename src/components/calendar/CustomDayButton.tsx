import { createContext, useContext, type CSSProperties } from "react";
import { DayButton, type DayButtonProps } from "@daypicker/react";
import { differenceInCalendarDays, getDay } from "date-fns";
import { cn } from "@/lib/utils";
import { findBookingForDate, isFirstDayOfBooking, isManualBooking, parseIsoDate } from "./utils";
import type { Booking } from "./types";

interface BookingDayContextValue {
  bookings: Booking[];
  onBookingClick: (date: Date) => void;
}
export const BookingDayContext = createContext<BookingDayContextValue | null>(null);

/**
 * Custom DayPicker DayButton that:
 * - Routes clicks on booked cells to the admin edit handler.
 * - Renders the booking note label spanning consecutive days within the same week.
 */
export default function CustomDayButton({
  day,
  modifiers,
  onClick,
  className,
  children,
  ...rest
}: DayButtonProps) {
  const calendar = useContext(BookingDayContext);
  const date = day.date;
  const booking = calendar && modifiers.booked ? findBookingForDate(date, calendar.bookings) : null;
  const note = booking?.note ?? null;

  // Monday-first weekday index (matches DayPicker's weekStartsOn={1}).
  const weekdayIndex = (getDay(date) + 6) % 7;
  const isFirstDay = booking ? isFirstDayOfBooking(date, booking) : false;
  const showNoteLabel = Boolean(
    booking && note && (isFirstDay || weekdayIndex === 0),
  );

  let noteSpan = 1;
  if (showNoteLabel && booking) {
    const remainingInBooking =
      differenceInCalendarDays(parseIsoDate(booking.end_date), date) + 1;
    const remainingInWeek = 7 - weekdayIndex;
    noteSpan = Math.max(1, Math.min(remainingInBooking, remainingInWeek));
  }

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (modifiers.disabled) return;
    if (booking) {
      if (isManualBooking(booking)) calendar?.onBookingClick(date);
      return;
    }
    onClick?.(e);
  };

  return (
    <DayButton
      {...rest}
      day={day}
      modifiers={modifiers}
      type="button"
      title={note ?? undefined}
      onClick={handleClick}
      className={cn(className, "rdp-day-button-reset")}
    >
      <span className="relative z-10">{children}</span>
      {showNoteLabel && booking && (
        <span
          className="rdp-note-label"
          aria-hidden="true"
          style={{ ["--note-span" as string]: String(noteSpan) } as CSSProperties}
        >
          <span>{note}</span>
        </span>
      )}
    </DayButton>
  );
}
