import { Link, useViewTransitionState } from "react-router";
import { APARTMENT_PHOTO_TRANSITION } from "@/lib/viewTransition";
import { useLocalizedHref } from "@/lib/i18n";
import { COMMON_FEATURES } from "@/data/appData";
import { Button } from "@/components/ui/button";
import { TooltipButton } from "@/components/ui/tooltip";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useLanguage } from "@/contexts/LanguageContext";
import {
  ArrowRight,
  Building,
  Calendar,
  Expand,
  Info,
  Users,
} from "@/components/icons";
import OverlayFeatures from "./apartment-card/OverlayFeatures";
import SeasonalPricing from "./apartment-card/SeasonalPricing";
import { eurFrom, peakRateDzd, tierForType } from "@/data/pricing";
import ContactButtons from "./apartment-card/ContactButtons";
import { DZD_UNIT, fill, formatEuro, formatNumber } from "./home/format";
import { fullNameOf, labelOf } from "./kit/apartment";
import Ratings from "./kit/Ratings";
import ResponsivePhoto from "./kit/ResponsivePhoto";
import DeferredCalendar from "./calendar/DeferredCalendar";
import SendDates from "./kit/SendDates";
import { whatsappHref } from "./kit/contact-links";

export interface ApartmentProps {
  id: string;
  slug: string;
  name: string;
  description: string;
  priceeur: number;
  pricedz: number;
  capacity: number;
  /** Beds of any size, sofas made up as beds included, as the Airbnb listing counts them. */
  beds: number;
  size: number;
  image: string;
  images: string[];
  floor: number;
  type: string;
  features: string[];
  airbnbLink?: string;
  /**
   * What the Airbnb listing shows, read by hand in December 2026. Never put
   * it in the structured data: these are another site's reviews.
   */
  airbnbRating?: number;
  contactPhone?: string;
}

export default function ApartmentCard({
  apartment,
  priority = false,
}: {
  apartment: ApartmentProps;
  /** Use for a card projected to appear above the fold. */
  priority?: boolean;
}) {
  const { t, language } = useLanguage();
  const loc = useLocalizedHref();

  const translatedName =
    t.apartmentNames[apartment.name as keyof typeof t.apartmentNames] || apartment.name;
  const translatedDescription =
    t.apartmentDescriptions[apartment.id as keyof typeof t.apartmentDescriptions]?.description;
  const detailHref = loc(`/apartments/${apartment.slug}`);
  const fromRate = apartment.pricedz;
  // Named only while navigating to this apartment: one name per page.
  const isLeaving = useViewTransitionState(detailHref);

  const specificFeatures = apartment.features.filter(
    (f) => !(COMMON_FEATURES as readonly string[]).includes(f),
  );

  const apartmentLabel = labelOf(t, apartment);
  const guests = { n: formatNumber(language, apartment.capacity) };

  return (
    <div className="catalog-card">
      <div className="catalog-card__cover">
        <div className="catalog-card__photo">
          <span className="catalog-card__number">{apartmentLabel}</span>
          <div className="catalog-card__features">
            <OverlayFeatures features={specificFeatures} />
          </div>
          <ResponsivePhoto
            src={apartment.image}
            alt={translatedName}
            sizes="(min-width: 88rem) 420px, (min-width: 64rem) 31vw, (min-width: 42rem) 46vw, calc(100vw - 2rem)"
            loading={priority ? "eager" : "lazy"}
            fetchPriority={priority ? "high" : "auto"}
            style={isLeaving ? { viewTransitionName: APARTMENT_PHOTO_TRANSITION } : undefined}
          />
        </div>
        <h3 className="catalog-card__title">
          <Link viewTransition to={detailHref}>
            {fullNameOf(t, apartment)}
            <ArrowRight className="catalog-card__arrow" aria-hidden="true" />
          </Link>
        </h3>
      </div>

      <div className="catalog-card__body">
        <Ratings apartment={apartment} compact />

        <div className="catalog-card__meta">
          <TooltipButton content={t.apartments.capacityPolicy.tooltip} contentClassName="max-w-[240px] leading-snug">
            <Users aria-hidden="true" />
            <span aria-hidden="true">{fill(t.kit.detail.guestsMax, guests)}</span>
            <span className="sr-only">{fill(t.kit.detail.guests, guests)}</span>
            <Info aria-hidden="true" className="catalog-card__info" />
          </TooltipButton>
          <span>
            <Expand aria-hidden="true" />
            {fill(t.landing.board.size, { n: formatNumber(language, apartment.size) })}
          </span>
          <span>
            <Building aria-hidden="true" />
            {t.floors[String(apartment.floor) as keyof typeof t.floors]}
          </span>
        </div>

        {translatedDescription && <p className="catalog-card__description">{translatedDescription}</p>}

        <div className="catalog-card__price">
          <p>
            <span>{t.kit.bar.from}</span>
            <strong><bdi>{formatNumber(language, fromRate)} {DZD_UNIT[language]}</bdi></strong>
            <span>{t.landing.hero.fromLabel}</span>
          </p>
          <p className="catalog-card__summer">
            {fill(t.kit.bar.summer, { price: `${formatNumber(language, peakRateDzd(tierForType(apartment.type)))} ${DZD_UNIT[language]}` })}
          </p>
          <p className="catalog-card__approx">
            <bdi>≈ {formatEuro(language, eurFrom(fromRate))}</bdi>
            <span aria-hidden="true">·</span>
            <span>~{formatNumber(language, Math.round(fromRate / apartment.capacity))} {DZD_UNIT[language]} {t.apartments.perPerson}</span>
          </p>
        </div>

        <SeasonalPricing type={apartment.type} />

        <Dialog>
          <DialogTrigger asChild>
            <Button type="button" variant="outline" className="catalog-card__availability">
              <Calendar aria-hidden="true" />
              {t.apartments.availability}
            </Button>
          </DialogTrigger>
          <DialogContent
            className="max-h-[90svh] w-[calc(100vw-1rem)] max-w-[420px] overflow-y-auto p-0 sm:w-fit sm:max-w-[95vw]"
            aria-describedby={undefined}
            closeLabel={t.a11y.close}
          >
            <DialogHeader className="px-12 py-3">
              <DialogTitle className="text-center">{t.apartments.availability}</DialogTitle>
            </DialogHeader>
            <div className="px-2 pb-3 sm:px-4 sm:pb-4">
              <DeferredCalendar apartmentId={apartment.id} apartmentName={apartmentLabel} />
              <SendDates
                href={whatsappHref(t.contact.message, {
                  apartment: { name: translatedName, id: apartment.id, phone: apartment.contactPhone },
                })}
              />
            </div>
          </DialogContent>
        </Dialog>

        <ContactButtons
          apartmentId={apartment.id}
          apartmentName={translatedName}
          airbnbLink={apartment.airbnbLink}
          contactPhone={apartment.contactPhone}
        />
      </div>
    </div>
  );
}
