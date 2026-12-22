import { useSyncExternalStore, type CSSProperties } from "react";
import { Link, useLoaderData, useParams } from "react-router";
import type { LoaderFunctionArgs, MetaFunction } from "react-router";
import {
  ArrowLeft,
  ArrowRight,
  Building,
  Check,
  CookingPot,
  Expand,
  Phone,
  Shield,
  Snowflake,
  Star,
  Telegram,
  Users,
  Waves,
  Wifi,
  Airbnb,
} from "@/components/icons";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import IconBadge, { type BadgeDeco } from "@/components/kit/IconBadge";
import PhotoStage from "@/components/kit/PhotoStage";
import { ResponsiveImage } from "@/components/ResponsiveImage";
import RouteFailurePage, { routeFailureMeta } from "@/components/RouteFailurePage";
import CompareTable from "@/components/kit/CompareTable";
import FaqList from "@/components/kit/FaqList";
import GuideRail from "@/components/kit/GuideRail";
import Ticker from "@/components/kit/Ticker";
import { TIER_GUIDES } from "@/data/guides";
import { nearestBeaches } from "@/data/beaches";
import { formatKm } from "@/components/beaches/km";
import { loadGuides } from "@/lib/blog.server";
import DeferredCalendar from "@/components/calendar/DeferredCalendar";
import { fullNameOf, labelOf, nameOf, thumbOf } from "@/components/kit/apartment";
import BookingCta from "@/components/kit/BookingCta";
import SendDates from "@/components/kit/SendDates";
import { phoneHref, telegramHref, whatsappHref } from "@/components/kit/contact-links";
import { DZD_UNIT, fill, formatNumber } from "@/components/home/format";
import { APARTMENT_PHOTO_TRANSITION } from "@/lib/viewTransition";
import { getFeatureIcon } from "@/lib/iconUtils";
import { useLanguage } from "@/contexts/LanguageContext";
import { allApartments, getApartmentBySlug, googleReviews } from "@/data/appData";
import { useGoogleRating } from "@/lib/google-place";
import { currentSeasonKey, eurFrom, peakRateDzd, rateDzd, SEASON_DISPLAY_ORDER, tierForType } from "@/data/pricing";
import { dictFor, isLang, DEFAULT_LANG, useLocalizedHref, type Lang } from "@/lib/i18n";
import { apartmentShareImage, buildMeta, fitTitle } from "@/lib/seo";
import { buildApartmentSchema, buildBreadcrumbList } from "@/lib/jsonld";

/** The beach as the gallery files it: "Plage - Jeanne d'Arc". */
const BEACH_PHOTO = "/assets/COMMON/02.avif";
const STRIP = [
  { key: "wifi", Icon: Wifi, deco: "rings" },
  { key: "ac", Icon: Snowflake, deco: "dots" },
  { key: "kitchen", Icon: CookingPot, deco: "rays" },
  { key: "beachfront", Icon: Waves, deco: "rings" },
] as const satisfies ReadonlyArray<{ key: string; Icon: unknown; deco: BadgeDeco }>;
const step = (i: number) => ({ "--i": i }) as CSSProperties;
const subscribeSeason = () => () => {};
const getPrerenderedSeason = () => null;

/** The three guides for this apartment's kind; nothing else is serialized. */
export function loader({ params }: LoaderFunctionArgs) {
  const lang: Lang = isLang(params.lang) ? params.lang : DEFAULT_LANG;
  const apartment = getApartmentBySlug(params.slug ?? "");
  return { guides: apartment ? loadGuides(lang, TIER_GUIDES[tierForType(apartment.type)]) : [] };
}

export const meta: MetaFunction = ({ params }) => {
  const lang: Lang = isLang(params.lang) ? params.lang : DEFAULT_LANG;
  const t = dictFor(lang);
  const slug = (params.slug ?? "") as string;
  const apt = getApartmentBySlug(slug);
  if (!apt) return routeFailureMeta(lang);
  const name = nameOf(t, apt);
  const fullName = fullNameOf(t, apt);
  const summary =
    t.apartmentDescriptionsShort[apt.description as keyof typeof t.apartmentDescriptionsShort] || apt.description;
  const label = labelOf(t, apt);
  // The snippet names what differs between apartments (number, size, floor,
  // price) within ~155 characters; the long text stays on the page itself.
  const facts = {
    id: apt.id,
    label,
    name,
    guests: formatNumber(lang, apt.capacity),
    size: formatNumber(lang, apt.size),
    floor: t.floors[String(apt.floor) as keyof typeof t.floors] || String(apt.floor),
    price: `${formatNumber(lang, apt.pricedz)} ${DZD_UNIT[lang]}`,
  };
  const description = fill(t.seo.apartmentMeta, facts);
  const pathname = `/apartments/${apt.slug}`;
  return buildMeta({
    lang,
    pathname,
    title: fitTitle(fill(t.seo.apartmentTitles[tierForType(apt.type)], facts), [t.seo.brandSuffix]),
    description,
    image: apartmentShareImage(apt.slug),
    jsonLd: [
      buildBreadcrumbList([
        { name: t.nav.home, url: `/${lang}` },
        { name: t.nav.apartments, url: `/${lang}/apartments` },
        { name: fullName, url: `/${lang}${pathname}` },
      ]),
      buildApartmentSchema({ apartment: apt, pathname: `/${lang}${pathname}`, name: fullName, description: summary }),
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
  // The active-season badge describes the visitor's date, which need not be
  // the date this static page was built. Keep the rate table itself crawlable.
  const season = useSyncExternalStore(subscribeSeason, currentSeasonKey, getPrerenderedSeason);
  const googleRating = useGoogleRating(googleReviews.rating);

  if (!apartment) {
    return <RouteFailurePage language={language} />;
  }

  const d = t.kit.detail;
  const name = nameOf(t, apartment);
  const fullName = fullNameOf(t, apartment);
  const tagline =
    t.apartmentDescriptions[apartment.id as keyof typeof t.apartmentDescriptions]?.description ?? "";
  const longDescription =
    t.apartmentDescriptionsShort[apartment.description as keyof typeof t.apartmentDescriptionsShort] ||
    apartment.description;
  const tier = tierForType(apartment.type);
  const extra = tier === "f2jacuzzi" || tier === "f3" ? t.kit.compare.extras[tier] : null;
  const unit = DZD_UNIT[language];
  const price = `${formatNumber(language, apartment.pricedz)} ${unit}`;
  const rating = formatNumber(language, googleRating, { minimumFractionDigits: 1 });
  const floor = t.floors[String(apartment.floor) as keyof typeof t.floors] || String(apartment.floor);
  const topic = { apartment: { name, id: apartment.id, phone: apartment.contactPhone } };
  const book = whatsappHref(t.contact.message, topic);
  const summerPrice = `${formatNumber(language, peakRateDzd(tier))} ${unit}`;
  const stay = fill(d.stay, {
    name: fullName,
    guests: formatNumber(language, apartment.capacity),
    size: formatNumber(language, apartment.size),
    rooms: fill(d.rooms[tier === "f2jacuzzi" ? "f2" : tier], { beds: formatNumber(language, apartment.beds) }),
    floor,
  });
  const amenities = t.home.amenities.features;
  const steps = [1, 2, 3, 4].map((n) => ({
    n,
    title: t.apartments.bookingSteps[`step${n}Title` as "step1Title"],
    text: t.apartments.bookingSteps[`step${n}Desc` as "step1Desc"],
  }));

  return (
    <div className="min-h-screen flex flex-col overflow-x-clip">
      <Navbar overlay />

      <main id="main-content" tabIndex={-1} className="flex-1">
        {/* ---------- Buy panel beside the photographs ----------
            The backdrop is the stage's first photograph, asked for with the
            stage's own sizes so the browser fetches it once, then blurred
            under a palm scrim: the apartment's own light, as on every hero. */}
        <section className="pdp-hero" aria-labelledby="apt-title">
          <ResponsiveImage
            className="pdp-hero__bg"
            src={apartment.images[0]}
            sizes="(max-width: 64rem) calc(100vw - 2rem), (max-width: 1400px) 54vw, 760px"
            alt=""
            loading="eager"
          />
          <span className="pdp-hero__scrim" aria-hidden="true" />
          <div className="container pdp-hero__body">
            <Link viewTransition to={loc("/apartments")} className="text-link pdp-back inline-flex items-center gap-1.5 text-sm">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              {t.nav.apartments}
            </Link>
            <div className="pdp-hero__grid">
              <div className="pdp-panel">
                <h1 id="apt-title" className="pdp-title">
                  {fullName}
                </h1>
                <div className="pdp-actions">
                  <BookingCta href={book} price={price} />
                  <p className="pdp-summer">{fill(t.kit.bar.summer, { price: summerPrice })}</p>
                  <p className="trust">
                    <span>
                      <Shield aria-hidden="true" />
                      {d.trustDeposit}
                    </span>
                    <span>
                      <Check aria-hidden="true" />
                      {d.trustArrival}
                    </span>
                    <span>
                      <Check aria-hidden="true" />
                      {d.trustCancel}
                    </span>
                  </p>
                </div>
                <ul className="chips">
                  <li className="chip">
                    <Waves aria-hidden="true" />
                    {d.chipBeach}
                  </li>
                  {extra && <li className="chip">{extra}</li>}
                </ul>
                {tagline && (
                  <p className="pdp-tagline">
                    {tagline}
                  </p>
                )}
                <a className="pdp-rating" href={googleReviews.url} target="_blank" rel="noopener noreferrer">
                  <span className="pdp-rating__stars" aria-hidden="true">
                    {[0, 1, 2, 3, 4].map((i) => (
                      <Star key={i} />
                    ))}
                  </span>
                  <span>{fill(d.rating, { rating })}</span>
                </a>
                {apartment.airbnbRating && (
                  <a className="pdp-rating" href={apartment.airbnbLink} target="_blank" rel="noopener noreferrer">
                    <Airbnb aria-hidden="true" />
                    <span>
                      {fill(d.airbnbRating, {
                        rating: formatNumber(language, apartment.airbnbRating.rating, { minimumFractionDigits: 1 }),
                        count: apartment.airbnbRating.count,
                      })}
                    </span>
                  </a>
                )}
                <ul className="pdp-facts">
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
                <nav className="pdp-pick" aria-label={d.pick}>
                  <p className="pdp-pick__label">{d.pick}</p>
                  <ul className="swatches">
                    {allApartments.map((a) => {
                      const aName = fullNameOf(t, a);
                      const current = a.slug === apartment.slug;
                      return (
                        <li key={a.slug}>
                          <Link
                            viewTransition
                            to={loc(`/apartments/${a.slug}`)}
                            className="swatch"
                            aria-current={current ? "page" : undefined}
                            title={aName}
                          >
                            <img src={thumbOf(a.image)} alt={aName} width={40} height={40} loading="lazy" decoding="async" />
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </nav>
              </div>

              <div className="pdp-stage">
                <PhotoStage
                  images={apartment.images}
                  alt={fullName}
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

        <Ticker />

        {/* ---------- Everything in the apartment ---------- */}
        <section className="kit-section" aria-labelledby="apt-equipment">
          <div className="container split">
            <div className="section-head rv">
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
              <img src={BEACH_PHOTO} srcSet={`/assets/COMMON/02-768w.avif 768w, ${BEACH_PHOTO} 1000w`} sizes="(max-width: 56rem) 100vw, 55vw" alt={t.landing.chapters.items[2].alt} width={1000} height={563} loading="lazy" decoding="async" />
              <p className="split__stat glass">
                <strong>{d.beachStat}</strong>
                <span>{d.beachStatLabel}</span>
              </p>
            </figure>
            <div className="rv">
              <h2 id="apt-beach" className="h-section">
                {d.beachTitle}
              </h2>
              <p className="lead">{d.beachText}</p>
              <ul className="split__points">
                {nearestBeaches().map((beach, i) => (
                  <li key={beach.id}>
                    <IconBadge icon={<Waves />} deco={i === 0 ? "rings" : "dots"} size="sm" />
                    <div>
                      <h3>{t.beaches.items[beach.id]}</h3>
                      <p>
                        {formatKm(language, beach.km, t.beaches)} {t.beaches.by[beach.travel]}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
              <Link viewTransition to={loc("/attractions")} className="text-link draw-underline split__more">
                {t.beaches.nearest}
                <ArrowRight aria-hidden="true" />
              </Link>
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
        <section className="kit-section band-tint" aria-labelledby="apt-calendar">
          <div className="container">
            <div className="pdp-before rv">
              <div className="section-head">
                <h2 id="apt-calendar" className="h-section">
                  {t.apartments.availability}
                </h2>
                <p className="lead">{stay}</p>
              </div>
              <div className="pdp-before__terms">
                <p>{fill(d.howToBook, { low: price, high: summerPrice })}</p>
                <p>{d.beforeComing}</p>
              </div>
            </div>
            <DeferredCalendar key={apartment.id} apartmentId={apartment.id} apartmentName={fullName} />
            <SendDates href={book} />
          </div>
        </section>

        {/* ---------- Four steps, then the other ways to reach us ---------- */}
        <section className="kit-section band-palm pdp-reservation" aria-labelledby="apt-steps">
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
              <BookingCta href={book} price={price} />
              <a className="btn btn--glass press" href={telegramHref(t.contact.message, topic)} target="_blank" rel="noopener noreferrer">
                <Telegram className="h-5 w-5" aria-hidden="true" />
                Telegram
              </a>
              <a className="btn btn--glass press" href={apartment.airbnbLink} target="_blank" rel="noopener noreferrer">
                <Airbnb className="h-5 w-5" aria-hidden="true" />
                Airbnb
              </a>
              <a className="btn btn--glass press" href={phoneHref(apartment.contactPhone)}>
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
              items={[
                ...([1, 2, 3, 4, 5, 6] as const).map((i) => ({
                  question: t.apartments.faq[`q${i}`],
                  answer: t.apartments.faq[`a${i}`],
                })),
                t.contact.questions.abroad,
              ]}
            />
          </div>
        </section>

        <DetailGuides />
      </main>

      <Footer />
    </div>
  );
}

/**
 * Kept apart so the page still renders where no loader ran (a test router,
 * a route without data): the guides are an addition, never a dependency.
 */
function DetailGuides() {
  const { t } = useLanguage();
  const data = useLoaderData<typeof loader>() as ReturnType<typeof loader> | undefined;
  return (
    <GuideRail
      id="apt-guides"
      title={t.kit.guides.detailTitle}
      lead={t.kit.guides.detailLead}
      guides={data?.guides ?? []}
    />
  );
}
