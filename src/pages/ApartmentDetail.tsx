import { lazy, Suspense, type CSSProperties } from "react";
import { Link, Navigate, useParams } from "react-router";
import type { MetaFunction } from "react-router";
import {
  ArrowLeft,
  Building,
  Check,
  CookingPot,
  Expand,
  MapPin,
  Phone,
  Shield,
  Snowflake,
  Star,
  Telegram,
  Users,
  Waves,
  Whatsapp,
  Wifi,
  Airbnb,
} from "@/components/icons";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import IconBadge, { type BadgeDeco } from "@/components/kit/IconBadge";
import PhotoStage from "@/components/kit/PhotoStage";
import CompareTable from "@/components/kit/CompareTable";
import FaqList from "@/components/kit/FaqList";
import { nameOf, nightlyDzd, thumbOf } from "@/components/kit/apartment";
import { whatsappHref } from "@/components/kit/whatsapp";
import { DZD_UNIT, fill, formatNumber } from "@/components/home/format";
import { APARTMENT_PHOTO_TRANSITION } from "@/lib/viewTransition";
import { getFeatureIcon } from "@/lib/iconUtils";
import { useLanguage } from "@/contexts/LanguageContext";
import { allApartments, getApartmentBySlug, googleReviews } from "@/data/appData";
import { currentSeasonKey, eurFrom, rateDzd, SEASON_DISPLAY_ORDER, tierForType } from "@/data/pricing";
import { dictFor, isLang, DEFAULT_LANG, useLocalizedHref, type Lang } from "@/lib/i18n";
import { buildMeta } from "@/lib/seo";
import { buildApartmentSchema, buildBreadcrumbList } from "@/lib/jsonld";

// The calendar pulls in date-fns + react-day-picker and its own stylesheet,
// none of which the first screen needs.
const CalendarAvailability = lazy(() => import("@/components/CalendarAvailability"));

// Warm the chunk as soon as the visitor approaches the availability section,
// so the Suspense fallback is rarely seen.
const preloadCalendar = () => {
  void import("@/components/CalendarAvailability");
};

/** The beach as the gallery files it: "Plage - Jeanne d'Arc". */
const BEACH_PHOTO = "/assets/COMMON/02.avif";
const STRIP = [
  { key: "wifi", Icon: Wifi, deco: "rings" },
  { key: "ac", Icon: Snowflake, deco: "dots" },
  { key: "kitchen", Icon: CookingPot, deco: "rays" },
  { key: "beachfront", Icon: Waves, deco: "rings" },
] as const satisfies ReadonlyArray<{ key: string; Icon: unknown; deco: BadgeDeco }>;
const step = (i: number) => ({ "--i": i }) as CSSProperties;

export const meta: MetaFunction = ({ params }) => {
  const lang: Lang = isLang(params.lang) ? params.lang : DEFAULT_LANG;
  const t = dictFor(lang);
  const slug = (params.slug ?? "") as string;
  const apt = getApartmentBySlug(slug);
  if (!apt) return [];
  const name = t.apartmentNames[apt.name as keyof typeof t.apartmentNames] || apt.name;
  const desc =
    t.apartmentDescriptionsShort[apt.description as keyof typeof t.apartmentDescriptionsShort] || apt.description;
  const pathname = `/apartments/${apt.slug}`;
  return buildMeta({
    lang,
    pathname,
    title: `${name} (${apt.type}, ${apt.size}m²) ${t.seo.apartmentDetailSuffix}`,
    description: desc,
    image: apt.image,
    jsonLd: [
      buildBreadcrumbList([
        { name: t.nav.home, url: `/${lang}` },
        { name: t.nav.apartments, url: `/${lang}/apartments` },
        { name, url: `/${lang}${pathname}` },
      ]),
      buildApartmentSchema({ apartment: apt, pathname: `/${lang}${pathname}`, name, description: desc }),
    ],
  });
};

/**
 * One apartment, laid out as a product page: the buy panel beside its
 * photographs at full size, the seven apartments as swatches, a feature strip
 * lifted over the hero, then the essentials, the beach on foot, the year's
 * prices, the calendar, the four booking steps, the comparison and the
 * questions. The booking bar (BookingBar, in the layout) follows the reader.
 */
export default function ApartmentDetail() {
  const { slug = "" } = useParams<{ slug: string }>();
  const { t, language } = useLanguage();
  const loc = useLocalizedHref();
  const apartment = getApartmentBySlug(slug);

  if (!apartment) {
    return <Navigate to={loc("/apartments")} replace />;
  }

  const d = t.kit.detail;
  const name = nameOf(t, apartment);
  const tagline =
    t.apartmentDescriptions[apartment.id as keyof typeof t.apartmentDescriptions]?.description ?? "";
  const longDescription =
    t.apartmentDescriptionsShort[apartment.description as keyof typeof t.apartmentDescriptionsShort] ||
    apartment.description;
  const label =
    t.apartmentNumber[apartment.id as keyof typeof t.apartmentNumber] ||
    `${t.apartmentNumber.appartement} ${t.apartmentNumber.numero} ${apartment.id}`;
  const tier = tierForType(apartment.type);
  const extra = tier === "f2jacuzzi" || tier === "f3" ? t.kit.compare.extras[tier] : null;
  const unit = DZD_UNIT[language];
  const price = `${formatNumber(language, nightlyDzd(apartment))} ${unit}`;
  const rating = formatNumber(language, googleReviews.rating, { minimumFractionDigits: 1 });
  const floor = t.floors[String(apartment.floor) as keyof typeof t.floors] || String(apartment.floor);
  const book = whatsappHref(t.contact.messagePrefix, { name, id: apartment.id, phone: apartment.contactPhone });
  const telegram = `https://t.me/residence_oasis?text=${encodeURIComponent(`${t.contact.messagePrefix} "${name}" [N°${apartment.id}]`)}`;
  const season = currentSeasonKey();
  const amenities = t.home.amenities.features;
  const steps = [1, 2, 3, 4].map((n) => ({
    n,
    title: t.apartments.bookingSteps[`step${n}Title` as "step1Title"],
    text: t.apartments.bookingSteps[`step${n}Desc` as "step1Desc"],
  }));

  return (
    <div className="min-h-screen flex flex-col overflow-x-clip">
      <Navbar />

      <main className="flex-1">
        {/* ---------- Buy panel beside the photographs ---------- */}
        <section className="pdp-hero" aria-labelledby="apt-title">
          <div className="container">
            <Link viewTransition to={loc("/apartments")} className="text-link mb-6 inline-flex items-center gap-1.5 text-sm">
              <ArrowLeft className="h-4 w-4 rtl:-scale-x-100" aria-hidden="true" />
              {t.nav.apartments}
            </Link>
            <div className="pdp-hero__grid">
              <div className="pdp-panel">
                <ul className="chips enter-rise" style={step(0)}>
                  <li className="chip">{label}</li>
                  <li className="chip">
                    <Waves aria-hidden="true" />
                    {d.chipBeach}
                  </li>
                  {extra && <li className="chip">{extra}</li>}
                </ul>
                <h1 id="apt-title" className="pdp-title enter-lift" style={step(1)}>
                  {name}
                </h1>
                {tagline && (
                  <p className="pdp-tagline enter-rise" style={step(2)}>
                    {tagline}
                  </p>
                )}
                <a className="pdp-rating enter-rise" style={step(2)} href={googleReviews.url} target="_blank" rel="noopener noreferrer">
                  <span className="pdp-rating__stars" aria-hidden="true">
                    {[0, 1, 2, 3, 4].map((i) => (
                      <Star key={i} />
                    ))}
                  </span>
                  <span>{fill(d.rating, { rating })}</span>
                </a>
                <ul className="pdp-facts enter-rise" style={step(3)}>
                  <li>
                    <Users aria-hidden="true" />
                    {fill(d.guests, { n: apartment.capacity })}
                  </li>
                  <li>
                    <Expand aria-hidden="true" />
                    {fill(d.size, { n: apartment.size })}
                  </li>
                  <li>
                    <Building aria-hidden="true" />
                    {floor}
                  </li>
                </ul>
                <nav className="pdp-pick enter-rise" style={step(4)} aria-label={d.pick}>
                  <p className="pdp-pick__label">
                    <span>{d.pick}</span>
                    <strong>{name}</strong>
                  </p>
                  <ul className="swatches">
                    {allApartments.map((a) => {
                      const aName = nameOf(t, a);
                      const current = a.slug === apartment.slug;
                      return (
                        <li key={a.slug}>
                          <Link
                            viewTransition
                            to={loc(`/apartments/${a.slug}`)}
                            className="swatch"
                            aria-current={current ? "page" : undefined}
                            title={`${aName} · N°${a.id}`}
                          >
                            <img src={thumbOf(a.image)} alt={`${aName}, N°${a.id}`} width={40} height={40} loading="lazy" decoding="async" />
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </nav>
                <div className="pdp-actions enter-rise" style={step(5)}>
                  <a className="btn-split" href={book} target="_blank" rel="noopener noreferrer">
                    <span className="btn-split__do">
                      <Whatsapp aria-hidden="true" />
                      <span className="lbl-long">{t.kit.bar.bookOn}</span>
                      <span className="lbl-short">{t.kit.bar.book}</span>
                    </span>
                    <span className="btn-split__price">
                      {price} <small>{t.kit.bar.perNight}</small>
                    </span>
                  </a>
                  <p className="trust">
                    <span>
                      <Shield aria-hidden="true" />
                      {d.trustDeposit}
                    </span>
                    <span>
                      <Check aria-hidden="true" />
                      {d.trustArrival}
                    </span>
                  </p>
                </div>
              </div>

              <div className="pdp-stage">
                <PhotoStage
                  images={apartment.images}
                  alt={name}
                  transitionName={APARTMENT_PHOTO_TRANSITION}
                  labels={{ photo: d.photo, prev: d.prevPhoto, next: d.nextPhoto, fullscreen: d.fullscreen }}
                />
              </div>
            </div>
          </div>
        </section>

        {/* ---------- Feature strip lifted over the hero ---------- */}
        <div className="container">
          <h2 className="sr-only">{d.essentials}</h2>
          <ul className="strip rv">
            {STRIP.map(({ key, Icon, deco }) => (
              <li key={key} className="strip__item">
                <IconBadge icon={<Icon />} deco={deco} />
                <h3 className="strip__title">{amenities[key].title}</h3>
                <p className="strip__text">{amenities[key].description}</p>
              </li>
            ))}
          </ul>
        </div>

        {/* ---------- Everything in the apartment ---------- */}
        <section className="kit-section" aria-labelledby="apt-equipment">
          <div className="container split">
            <div className="section-head rv">
              <span className="kicker">{d.essentials}</span>
              <h2 id="apt-equipment" className="h-section">
                {t.apartments.featuresAndAmenities}
              </h2>
              <p className="lead">{longDescription}</p>
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{t.apartments.capacityPolicy.note}</p>
            </div>
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 rv-stagger">
              {apartment.features.map((feature, i) => (
                <li
                  key={feature}
                  style={step(i % 6)}
                  className="hover-lift flex items-center gap-3 rounded-2xl border bg-card p-4"
                >
                  <span className="shrink-0 text-[var(--color-lagoon)]">{getFeatureIcon(feature, "h-6 w-6")}</span>
                  <span className="text-[0.9375rem]">{t.features[feature as keyof typeof t.features] || feature}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ---------- The beach, on foot ---------- */}
        <section className="kit-section band-tint" aria-labelledby="apt-beach">
          <div className="container split split--flip">
            <figure className="split__media rv-photo">
              <img src={BEACH_PHOTO} srcSet={`/assets/COMMON/02-768w.avif 768w, ${BEACH_PHOTO} 1000w`} sizes="(max-width: 56rem) 100vw, 55vw" alt={t.landing.chapters.items[0].alt} width={1000} height={563} loading="lazy" decoding="async" />
              <p className="split__stat glass">
                <strong>{d.beachStat}</strong>
                <span>{d.beachStatLabel}</span>
              </p>
            </figure>
            <div className="rv">
              <span className="kicker">{d.beachEyebrow}</span>
              <h2 id="apt-beach" className="h-section">
                {d.beachTitle}
              </h2>
              <p className="lead">{d.beachText}</p>
              <ul className="split__points">
                {t.landing.where.stops.slice(2).map((stop, i) => (
                  <li key={stop.label}>
                    <IconBadge icon={<MapPin />} deco={i === 0 ? "rings" : "dots"} size="sm" />
                    <div>
                      <h3>{stop.distance}</h3>
                      <p>{stop.label}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* ---------- The year's prices ---------- */}
        <section className="kit-section" aria-labelledby="apt-prices">
          <div className="container">
            <div className="section-head rv">
              <h2 id="apt-prices" className="h-section">
                {d.pricesTitle}
              </h2>
              <p className="lead">{d.pricesLead}</p>
            </div>
            <ul className="rates rv-stagger">
              {SEASON_DISPLAY_ORDER.map((s, i) => {
                const dzd = rateDzd(tier, s);
                const now = s === season;
                return (
                  <li key={s} className="rate" data-now={now ? "" : undefined} style={step(i)}>
                    <span className="rate__when">
                      {t.apartments.seasons[s]}
                      {now && <span className="rate__now">{d.now}</span>}
                    </span>
                    <span className="rate__price">
                      {formatNumber(language, dzd)} {unit}
                    </span>
                    <span className="rate__eur">≈ {formatNumber(language, eurFrom(dzd))} €</span>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        {/* ---------- Availability ---------- */}
        <section
          className="kit-section band-tint"
          aria-labelledby="apt-calendar"
          onMouseEnter={preloadCalendar}
          onTouchStart={preloadCalendar}
          onFocus={preloadCalendar}
        >
          <div className="container">
            <h2 id="apt-calendar" className="h-section rv mb-10">
              {t.apartments.availability}
            </h2>
            <Suspense fallback={<div className="py-10 text-center text-sm text-muted-foreground">{t.apartments.loadingCalendar}</div>}>
              <CalendarAvailability apartmentId={apartment.id} apartmentName={name} />
            </Suspense>
          </div>
        </section>

        {/* ---------- Four steps, then the other ways to reach us ---------- */}
        <section className="kit-section band-palm" aria-labelledby="apt-steps">
          <div className="container">
            <div className="section-head section-head--center rv">
              <h2 id="apt-steps" className="h-section">
                {d.stepsTitle}
              </h2>
              <p className="lead">{d.stepsLead}</p>
            </div>
            <ol className="steps rv-stagger">
              {steps.map((s, i) => (
                <li key={s.n} className="step" style={step(i)}>
                  <span className="step__n">{String(s.n).padStart(2, "0")}</span>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </li>
              ))}
            </ol>
            <div className="mt-12 flex flex-wrap justify-center gap-3">
              <a className="btn-split" href={book} target="_blank" rel="noopener noreferrer">
                <span className="btn-split__do">
                  <Whatsapp aria-hidden="true" />
                  {t.kit.bar.bookOn}
                </span>
                <span className="btn-split__price">
                  {price} <small>{t.kit.bar.perNight}</small>
                </span>
              </a>
              <a className="btn btn--glass press" href={telegram} target="_blank" rel="noopener noreferrer">
                <Telegram className="h-5 w-5" aria-hidden="true" />
                Telegram
              </a>
              <a className="btn btn--glass press" href={apartment.airbnbLink} target="_blank" rel="noopener noreferrer">
                <Airbnb className="h-5 w-5" aria-hidden="true" />
                Airbnb
              </a>
              <a className="btn btn--glass press" href={`tel:+${apartment.contactPhone || "213561472990"}`}>
                <Phone className="h-5 w-5" aria-hidden="true" />
                {t.contact.phone}
              </a>
            </div>
          </div>
        </section>

        {/* ---------- The other apartments ---------- */}
        <section className="kit-section" aria-labelledby="apt-compare">
          <div className="container">
            <div className="section-head rv">
              <h2 id="apt-compare" className="h-section">
                {t.kit.compare.title}
              </h2>
              <p className="lead">{t.kit.compare.lead}</p>
            </div>
            <CompareTable headingId="apt-compare" current={tier} />
          </div>
        </section>

        {/* ---------- Questions ---------- */}
        <section className="kit-section band-tint" aria-labelledby="apt-faq">
          <div className="container">
            <h2 id="apt-faq" className="h-section text-center rv">
              {t.apartments.faq.title}
            </h2>
            <FaqList
              items={([1, 2, 3, 4, 5, 6] as const).map((i) => ({
                question: t.apartments.faq[`q${i}`],
                answer: t.apartments.faq[`a${i}`],
              }))}
            />
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
