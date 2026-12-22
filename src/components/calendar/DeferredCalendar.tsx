import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import ErrorBoundary from "@/components/ErrorBoundary";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import { useLocalizedHref } from "@/lib/i18n";

const CalendarAvailability = lazy(() => import("@/components/CalendarAvailability"));

interface DeferredCalendarProps {
  apartmentId: string;
  apartmentName: string;
}

/** Keep the calendar code and availability request out of the first screen. */
export default function DeferredCalendar({ apartmentId, apartmentName }: DeferredCalendarProps) {
  const { t } = useLanguage();
  const loc = useLocalizedHref();
  const region = useRef<HTMLDivElement>(null);
  const [requested, setRequested] = useState(false);

  const activate = useCallback(() => {
    const target = region.current;
    // If activation removes the focused button, keep focus inside the calendar.
    if (target?.contains(document.activeElement)) target.focus({ preventScroll: true });
    setRequested(true);
  }, []);

  useEffect(() => {
    const target = region.current;
    if (!target || requested) return;
    if (typeof IntersectionObserver === "undefined") {
      activate();
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      if (region.current !== target || !entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      activate();
    }, { rootMargin: "400px 0px" });
    observer.observe(target);
    return () => observer.disconnect();
  }, [activate, requested]);

  const contact = <a className="text-link underline" href={loc("/contact")}>{t.apartments.calendarLoadError}</a>;

  return (
    <div ref={region} tabIndex={-1} role="group" aria-label={t.apartments.availability} className="min-h-[27rem]">
      {requested ? (
        <ErrorBoundary fallback={
          <div className="space-y-3 pt-10 text-center">
            <p role="alert">{contact}</p>
            {/* A script that failed once stays failed for this page (or was
                replaced by a newer deployment): only a reload gets it back. */}
            <Button type="button" variant="outline" onClick={() => window.location.reload()}>
              {t.apartments.calendar.retry}
            </Button>
          </div>
        }>
          <Suspense fallback={<p role="status" className="pt-10 text-center text-sm text-muted-foreground">{t.apartments.loadingCalendar}</p>}>
            <CalendarAvailability apartmentId={apartmentId} apartmentName={apartmentName} />
          </Suspense>
        </ErrorBoundary>
      ) : (
        <div className="flex justify-center pt-10">
          <button type="button" className="btn btn--palm press calendar-activate" onClick={activate}>
            {t.apartments.showCalendar}
          </button>
          <noscript>{contact}</noscript>
        </div>
      )}
    </div>
  );
}
