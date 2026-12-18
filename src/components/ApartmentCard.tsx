import { useState, lazy, Suspense } from "react";
import { Link, useNavigate, useViewTransitionState } from "react-router";
import { APARTMENT_PHOTO_TRANSITION } from "@/lib/viewTransition";
import { useLocalizedHref } from "@/lib/i18n";
import { COMMON_FEATURES } from "@/data/appData";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/contexts/LanguageContext";
import {
  Calendar,
  Images,
  Info,
  Parking,
  Snowflake,
  Users,
  Wifi,
} from "@/components/icons";
import OverlayFeatures from "./apartment-card/OverlayFeatures";
import SeasonalPricing from "./apartment-card/SeasonalPricing";
import { currentSeasonKey, eurFrom, rateDzd, tierForType } from "@/data/pricing";
import ContactButtons from "./apartment-card/ContactButtons";
import { DZD_UNIT, formatNumber } from "./home/format";
import { ResponsiveImage } from "./ResponsiveImage";

const CalendarAvailability = lazy(() => import("./CalendarAvailability"));

export interface ApartmentProps {
  id: string;
  slug: string;
  name: string;
  description: string;
  priceeur: number;
  pricedz: number;
  capacity: number;
  size: number;
  image: string;
  images: string[];
  floor: number;
  type: string;
  features: string[];
  airbnbLink?: string;
  contactPhone?: string;
}

export default function ApartmentCard({
  apartment,
  priority = false,
}: {
  apartment: ApartmentProps;
  /** Set on the first card only: its image is the LCP element above the fold. */
  priority?: boolean;
}) {
  const { t, language } = useLanguage();
  const loc = useLocalizedHref();
  const navigate = useNavigate();
  const [isHovered, setIsHovered] = useState(false);
  const [calendarOpen, setCalendarOpen] = useState(false);

  const translatedName =
    t.apartmentNames[apartment.name as keyof typeof t.apartmentNames] || apartment.name;
  const translatedDescription =
    t.apartmentDescriptionsShort[
      apartment.description as keyof typeof t.apartmentDescriptionsShort
    ] || "";
  const detailHref = loc(`/apartments/${apartment.slug}`);
  // Nightly rate for the season active today. Prerendered HTML carries the
  // build-day rate; the weekly scheduled rebuild keeps it aligned with the
  // season windows, and hydration corrects it client-side on boundary days.
  const currentRateDz = rateDzd(tierForType(apartment.type), currentSeasonKey());
  const goToDetail = () => navigate(detailHref, { viewTransition: true });
  // Named only while navigating to this apartment: one name per page.
  const isLeaving = useViewTransitionState(detailHref);

  const specificFeatures = apartment.features.filter(
    (f) => !(COMMON_FEATURES as readonly string[]).includes(f),
  );

  const apartmentLabel =
    t.apartmentNumber[apartment.id as keyof typeof t.apartmentNumber] ||
    `${t.apartmentNumber.appartement} ${t.apartmentNumber.numero} ${apartment.id}`;

  return (
    <div
      className="hover-lift h-full rounded-3xl overflow-hidden border bg-card group"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="relative overflow-hidden h-64">
        {/* Apartment number — top-left */}
        <div className="absolute top-4 left-4 z-10">
          <div className="bg-secondary text-secondary-foreground font-semibold text-xs px-2 py-1 rounded-full shadow-xs border border-secondary/20">
            N°{apartment.id}
          </div>
        </div>

        <OverlayFeatures features={specificFeatures} />

        <ResponsiveImage
          src={apartment.image}
          alt={translatedName}
          // The card is inset by the container padding, so a bare 100vw would
          // make the browser pick a variant wider than the slot ever gets.
          sizes="(max-width: 640px) calc(100vw - 2rem), (max-width: 1024px) 50vw, 33vw"
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "auto"}
          style={isLeaving ? { viewTransitionName: APARTMENT_PHOTO_TRANSITION } : undefined}
          className={cn(
            "w-full h-full object-cover transition-transform duration-700 cursor-pointer",
            isHovered ? "scale-[1.03]" : "scale-100",
          )}
          onClick={goToDetail}
        />

        {/* Overlay — title (left) + capacity (right) */}
        <div
          className="absolute inset-0 bg-linear-to-b from-transparent to-black/60 flex items-end p-6 cursor-pointer"
          onClick={goToDetail}
        >
          <div className="w-full flex items-end justify-between gap-3">
            {/* h2: the card sits directly under the page h1, and skipping a
                level breaks screen-reader outline navigation. */}
            <h2 className="text-white text-xl font-bold leading-tight text-left">
              {translatedName}
            </h2>
            <div className="text-right shrink-0">
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    type="button"
                    onClick={(e) => e.stopPropagation()}
                    className="inline-flex items-center justify-end gap-1.5 text-white text-sm cursor-help"
                  >
                    <Users className="h-6 w-6" aria-hidden="true" />
                    <span>
                      {apartment.capacity} {t.apartments.filters.guests}
                    </span>
                    <Info className="h-3 w-3 opacity-75" aria-hidden="true" />
                  </button>
                </TooltipTrigger>
                <TooltipContent className="max-w-[240px] text-xs leading-snug">
                  {t.apartments.capacityPolicy.tooltip}
                </TooltipContent>
              </Tooltip>
            </div>
          </div>
        </div>
      </div>

      {/* Trust strip */}
      <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 px-4 py-2.5 border-b text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1">
          <Snowflake className="w-4 h-4 text-[var(--color-lagoon)]" />
          {t.apartments.trust.gatedResidence}
        </span>
        <span className="text-muted-foreground/40" aria-hidden="true">
          ·
        </span>
        <span className="inline-flex items-center gap-1">
          <Parking className="w-4 h-4 text-[var(--color-lagoon)]" />
          {t.apartments.trust.freeParking}
        </span>
        <span className="text-muted-foreground/40" aria-hidden="true">
          ·
        </span>
        <span className="inline-flex items-center gap-1">
          <Wifi className="w-4 h-4 text-[var(--color-lagoon)]" />
          {t.apartments.trust.fastWifi}
        </span>
      </div>

      <div className="p-6 space-y-4">
        {translatedDescription && (
          <p className="text-sm text-muted-foreground leading-relaxed line-clamp-3">
            {translatedDescription}
          </p>
        )}

        {/* Price — current-season rate in DA, € + per-person secondary */}
        <div className="flex flex-col items-center pt-2">
          <div className="flex items-baseline gap-1">
            <span className="font-display text-[1.75rem] font-semibold text-[var(--color-palm)]">
              {formatNumber(language, currentRateDz)} {DZD_UNIT[language]}
            </span>
            <span className="text-muted-foreground text-sm">/ {t.booking.summary.night}</span>
          </div>
          <div className="text-sm text-muted-foreground mt-1">
            ≈ €{eurFrom(currentRateDz)} · ~
            {formatNumber(language, Math.round(currentRateDz / apartment.capacity))} {DZD_UNIT[language]} /{" "}
            {t.apartments.perPerson}
          </div>
          <div className="mt-1.5 inline-flex items-center rounded-full bg-secondary/60 px-2.5 py-0.5 text-xs font-medium text-secondary-foreground">
            {t.apartments.weeklyDiscount}
          </div>
        </div>

        <SeasonalPricing type={apartment.type} />

        <hr className="my-4" />

        <div className="flex flex-row justify-center gap-3">
          <Button asChild className="btn-primary flex-1 min-w-0 [&_svg]:size-5">
            <Link viewTransition to={detailHref}>
              <Images className="me-2 shrink-0" />
              <span className="truncate">{t.apartments.filters.viewDetails}</span>
            </Link>
          </Button>
          <Button
            variant="outline"
            className="flex-1 min-w-0 border-[var(--color-palm)] text-[var(--color-palm)] hover:bg-[var(--color-palm)]/5 [&_svg]:size-5"
            onClick={() => setCalendarOpen(true)}
            onMouseEnter={() => {
              void import("./CalendarAvailability");
            }}
            onFocus={() => {
              void import("./CalendarAvailability");
            }}
          >
            <Calendar className="me-2 shrink-0" />
            <span className="truncate">{t.apartments.availability || "Availability"}</span>
          </Button>
        </div>

        <hr className="my-4" />

        <ContactButtons
          apartmentId={apartment.id}
          apartmentName={translatedName}
          airbnbLink={apartment.airbnbLink}
          contactPhone={apartment.contactPhone}
        />
      </div>

      {/* Calendar modal — direct open, fade animations via CSS override */}
      <Dialog open={calendarOpen} onOpenChange={setCalendarOpen}>
        <DialogContent className="w-[calc(100vw-1rem)] max-w-[420px] sm:w-fit sm:max-w-[95vw] p-0">
          <DialogHeader className="px-4 py-3 text-center sm:text-center">
            <DialogTitle className="text-center sm:text-center">
              {t.apartments.availability || "Availability"}
            </DialogTitle>
          </DialogHeader>
          <div className="px-2 pb-3 sm:px-4 sm:pb-4 overflow-x-auto">
            <Suspense fallback={null}>
              <CalendarAvailability apartmentId={apartment.id} apartmentName={apartmentLabel} />
            </Suspense>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
