import type { CSSProperties } from "react";
import { Link, useLoaderData, type LoaderFunctionArgs, type MetaFunction } from "react-router";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PageHero from "@/components/kit/PageHero";
import GuideRail from "@/components/kit/GuideRail";
import IconBadge from "@/components/kit/IconBadge";
import PlacePhoto from "@/components/kit/PlacePhoto";
import { placePhotoCopy } from "@/components/kit/placePhotoCopy";
import BookingClose from "@/components/home/BookingClose";
import { ResponsiveImage } from "@/components/ResponsiveImage";
import { ArrowRight, Car, ChevronDown, Waves as WavesIcon } from "@/components/icons";
import { fill, formatNumber } from "@/components/home/format";
import BeachCard from "@/components/beaches/BeachCard";
import ResortCard from "@/components/beaches/ResortCard";
import SightCard from "@/components/beaches/SightCard";
import { formatKm } from "@/components/beaches/km";
import CoastMap from "@/components/beaches/CoastMap";
import { useLanguage } from "@/contexts/LanguageContext";
import { beachCopy, useBeachCopy } from "@/components/beaches/useBeachCopy";
import { BEACHES, MAX_BEACH_KM, NEXT_DOOR_BEACH, RESORTS, beachAnchor, beachesBy, resortAnchor } from "@/data/beaches";
import { BEACH_GUIDES } from "@/data/guides";
import type { PlacePhotoId } from "@/data/place-photos";
import { RESTAURANTS } from "@/data/restaurants";
import { SIGHTS, sightAnchor } from "@/data/sights";
import { loadGuides } from "@/lib/blog.server";
import { dictFor, isLang, DEFAULT_LANG, useLocalizedHref, type Lang } from "@/lib/i18n";
import { buildMeta, photoShareImage } from "@/lib/seo";
import { buildBeachList, buildBreadcrumbList, buildPhotoCredits } from "@/lib/jsonld";
import "@/beaches.css";

const HERO_PHOTO = "/assets/COMMON/02.avif";
const MIN_BEACH_KM = Math.min(...BEACHES.map((b) => b.km));
/** The article that says where swimming is authorised or banned, and how to check. */
const SWIM_RULES_GUIDE = "restrictions-baignade-skikda";
/** The photograph beside the link to the restaurants. */
const EAT_PHOTO: PlacePhotoId = "filfila-sunset";
/** Every free photograph on this page, in reading order. */
const PAGE_PHOTOS: readonly PlacePhotoId[] = [
  ...(["east", "west"] as const).flatMap((side) => beachesBy("wild", side).flatMap(({ placePhoto }) => placePhoto ?? [])),
  ...SIGHTS.map(({ photo }) => photo),
  EAT_PHOTO,
];

/** Only the four guide cards are serialized. */
export function loader({ params }: LoaderFunctionArgs) {
  const lang: Lang = isLang(params.lang) ? params.lang : DEFAULT_LANG;
  return { guides: loadGuides(lang, BEACH_GUIDES) };
}

export { shouldRevalidate } from "@/lib/revalidate";

export const meta: MetaFunction = ({ params }) => {
  const lang: Lang = isLang(params.lang) ? params.lang : DEFAULT_LANG;
  const t = dictFor(lang);
  const copy = beachCopy(lang);
  const ordered = [...BEACHES].sort((a, b) => a.km - b.km);
  return buildMeta({
    lang,
    pathname: "/attractions",
    title: t.seo.attractions.title,
    description: t.seo.attractions.description,
    image: photoShareImage(HERO_PHOTO),
    imageAlt: t.landing.chapters.items[2].alt,
    jsonLd: [
      buildBreadcrumbList([
        { name: t.nav.home, url: `/${lang}` },
        { name: t.nav.attractions, url: `/${lang}/attractions` },
      ]),
      buildBeachList({
        name: copy.title,
        pathname: `/${lang}/attractions/`,
        beaches: ordered.map((beach) => ({ name: copy.items[beach.id], anchor: beachAnchor(beach.id) })),
        resorts: RESORTS.map((resort) => ({ name: copy.resorts.items[resort.id].name, anchor: resortAnchor(resort.id) })),
        sights: SIGHTS.map((sight) => ({ name: copy.sights.items[sight.id].name, anchor: sightAnchor(sight.id) })),
      }),
      buildPhotoCredits(PAGE_PHOTOS, placePhotoCopy(lang).photos),
    ],
  });
};

/** Tips, each with its own badge. */
const TIP_ICONS = [Car, Car, WavesIcon] as const;

export default function Attractions() {
  const { t, language } = useLanguage();
  const loc = useLocalizedHref();
  const data = useLoaderData<typeof loader>() as Awaited<ReturnType<typeof loader>> | undefined;
  const b = useBeachCopy();
  const km = (value: number) => formatKm(language, value, b);

  const privateBeaches = beachesBy("private");
  const chips = [
    fill(b.chips.private, { n: formatNumber(language, privateBeaches.length) }),
    fill(b.chips.wild, { n: formatNumber(language, beachesBy("wild").length) }),
    fill(b.chips.range, { min: km(MIN_BEACH_KM), max: km(MAX_BEACH_KM) }),
  ];

  return (
    <div className="beaches-page min-h-screen flex flex-col overflow-x-clip">
      <Navbar />
      <main id="main-content" tabIndex={-1} className="flex-1">
        <PageHero
          image={HERO_PHOTO}
          chips={chips}
          title={b.title}
          lead={b.lead}
          actions={
            <a href="#coast-title" className="btn btn--sun press">
              {b.toCoast}
              <ChevronDown aria-hidden="true" />
            </a>
          }
        />

        {/* ---------- The coast, drawn ---------- */}
        <section className="kit-section coast-section" aria-labelledby="coast-title">
          <div className="container">
            <div className="section-head rv">
              <h2 id="coast-title" className="h-section">
                {b.coast.title}
              </h2>
              <p className="lead">{b.coast.lead}</p>
            </div>
            <CoastMap />
          </div>
        </section>

        {/* ---------- Jeanne d'Arc, the beach next door, on foot ---------- */}
        <section
          id={beachAnchor(NEXT_DOOR_BEACH.id)}
          className="kit-section band-tint next-door"
          aria-labelledby="next-door-title"
        >
          <div className="container split">
            <div className="rv">
              <h2 id="next-door-title" className="h-section">
                {b.nextDoor.title}
              </h2>
              <p className="lead">{b.nextDoor.text}</p>
              <Link viewTransition to={loc(`/blog/${NEXT_DOOR_BEACH.guide}`)} className="text-link draw-underline next-door__link">
                {b.nextDoor.link}
                <ArrowRight aria-hidden="true" />
              </Link>
            </div>
            <figure className="split__media rv-photo">
              <ResponsiveImage
                src={NEXT_DOOR_BEACH.photo}
                alt={t.landing.chapters.items[0].alt}
                sizes="(max-width: 56rem) 100vw, 55vw"
                loading="lazy"
              />
              <p className="split__stat glass">
                <strong>{b.nextDoor.stat}</strong>
                <span>{b.nextDoor.statLabel}</span>
              </p>
            </figure>
          </div>
        </section>

        {/* ---------- The two resorts next door ---------- */}
        <section className="kit-section" aria-labelledby="resorts-title">
          <div className="container">
            <div className="section-head rv">
              <h2 id="resorts-title" className="h-section">
                {b.resorts.title}
              </h2>
              <p className="lead">{b.resorts.lead}</p>
            </div>
            <ul className="beach-grid beach-grid--two rv-stagger">
              {RESORTS.map((resort, i) => (
                <ResortCard key={resort.id} resort={resort} index={i} />
              ))}
            </ul>
          </div>
        </section>

        {/* ---------- Private beaches ---------- */}
        <section className="kit-section band-tint" aria-labelledby="private-title">
          <div className="container">
            <div className="section-head rv">
              <h2 id="private-title" className="h-section">
                {b.private.title}
              </h2>
              <p className="lead">{b.private.lead}</p>
            </div>
            <ul className="beach-grid beach-grid--four rv-stagger">
              {privateBeaches.map((beach, i) => (
                <BeachCard key={beach.id} beach={beach} index={i % 4} heading="h3" />
              ))}
            </ul>
          </div>
        </section>

        {/* ---------- Wild beaches, east then west ---------- */}
        <section className="kit-section" aria-labelledby="wild-title">
          <div className="container">
            <div className="section-head rv">
              <h2 id="wild-title" className="h-section">
                {b.wild.title}
              </h2>
              <p className="lead">{b.wild.lead}</p>
              <p className="swim-note">
                {b.wild.swim.text}{" "}
                <Link viewTransition to={loc(`/blog/${SWIM_RULES_GUIDE}`)}>
                  {b.wild.swim.link}
                </Link>
              </p>
            </div>
            {(["east", "west"] as const).map((side) => (
              <div key={side} className="beach-side">
                <h3 className="beach-side__title rv">{b.wild[side]}</h3>
                <ul className="beach-grid rv-stagger">
                  {beachesBy("wild", side).map((beach, i) => (
                    <BeachCard key={beach.id} beach={beach} index={i % 3} heading="h4" />
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* ---------- Before the road ---------- */}
        <section className="tips-band band-palm" aria-labelledby="tips-title">
          <div className="container">
            <h2 id="tips-title" className="h-section rv">
              {b.tips.title}
            </h2>
            <ul className="tips rv-stagger">
              {b.tips.items.map((tip, i) => {
                const Icon = TIP_ICONS[i % TIP_ICONS.length];
                return (
                  <li key={tip.title} style={{ "--i": i } as CSSProperties}>
                    <IconBadge icon={<Icon />} deco={i === 1 ? "rings" : "dots"} size="sm" />
                    <div>
                      <h3>{tip.title}</h3>
                      <p>{tip.text}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        {/* ---------- Beyond the beaches ---------- */}
        <section className="kit-section" aria-labelledby="sights-title">
          <div className="container">
            <div className="section-head rv">
              <h2 id="sights-title" className="h-section">
                {b.sights.title}
              </h2>
              <p className="lead">{b.sights.lead}</p>
            </div>
            <ul className="beach-grid beach-grid--four rv-stagger">
              {SIGHTS.map((sight, i) => (
                <SightCard key={sight.id} sight={sight} index={i % 4} />
              ))}
            </ul>
          </div>
        </section>

        {/* ---------- Where to eat ---------- */}
        <section className="kit-section band-tint" aria-labelledby="eat-title">
          <div className="container split">
            <div className="rv">
              <h2 id="eat-title" className="h-section">
                {b.eat.title}
              </h2>
              <p className="lead">{fill(b.eat.text, { n: formatNumber(language, RESTAURANTS.length) })}</p>
              <Link viewTransition to={loc("/restaurants")} className="text-link draw-underline next-door__link">
                {b.eat.link}
                <ArrowRight aria-hidden="true" />
              </Link>
            </div>
            <figure className="split__media rv-photo">
              <PlacePhoto id={EAT_PHOTO} sizes="(max-width: 56rem) 100vw, 55vw" />
            </figure>
          </div>
        </section>

        <GuideRail id="beach-guides" title={b.guides.title} lead={b.guides.lead} guides={data?.guides ?? []} />
        <BookingClose />
      </main>
      <Footer />
    </div>
  );
}
