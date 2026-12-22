import { useRef, useState, type CSSProperties } from "react";
import { Link, useLoaderData, type LoaderFunctionArgs, type MetaFunction } from "react-router";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PageHero from "@/components/kit/PageHero";
import GuideRail from "@/components/kit/GuideRail";
import IconBadge from "@/components/kit/IconBadge";
import BookingClose from "@/components/home/BookingClose";
import { ResponsiveImage } from "@/components/ResponsiveImage";
import { ArrowRight, Car, Pause, Play, Waves as WavesIcon } from "@/components/icons";
import { fill, formatNumber } from "@/components/home/format";
import BeachCard from "@/components/beaches/BeachCard";
import { formatKm } from "@/components/beaches/km";
import CoastMap from "@/components/beaches/CoastMap";
import Waves from "@/components/beaches/Waves";
import { useSeaLive } from "@/components/beaches/useSeaLive";
import { useLanguage } from "@/contexts/LanguageContext";
import { beachCopy, useBeachCopy } from "@/components/beaches/useBeachCopy";
import { BEACHES, MAX_BEACH_KM, NEXT_DOOR_BEACH, beachAnchor, beachesBy } from "@/data/beaches";
import { BEACH_GUIDES } from "@/data/guides";
import { loadGuides } from "@/lib/blog.server";
import { dictFor, isLang, DEFAULT_LANG, useLocalizedHref, type Lang } from "@/lib/i18n";
import { buildMeta } from "@/lib/seo";
import { buildBeachList, buildBreadcrumbList } from "@/lib/jsonld";
import "@/beaches.css";

const HERO_PHOTO = "/assets/COMMON/02.avif";
const MIN_BEACH_KM = Math.min(...BEACHES.map((b) => b.km));

/** Only the four guide cards are serialized. */
export function loader({ params }: LoaderFunctionArgs) {
  const lang: Lang = isLang(params.lang) ? params.lang : DEFAULT_LANG;
  return { guides: loadGuides(lang, BEACH_GUIDES) };
}

export const meta: MetaFunction = ({ params }) => {
  const lang: Lang = isLang(params.lang) ? params.lang : DEFAULT_LANG;
  const t = dictFor(lang);
  const copy = beachCopy(lang);
  const ordered = [...BEACHES].sort((a, b) => a.km - b.km);
  return buildMeta({
    lang,
    pathname: "/beaches",
    title: t.seo.beaches.title,
    description: t.seo.beaches.description,
    image: "/og/og-home.png",
    jsonLd: [
      buildBreadcrumbList([
        { name: t.nav.home, url: `/${lang}` },
        { name: t.nav.beaches, url: `/${lang}/beaches` },
      ]),
      buildBeachList({
        name: copy.title,
        pathname: `/${lang}/beaches/`,
        beaches: ordered.map((beach) => ({ name: copy.items[beach.id], anchor: beachAnchor(beach.id) })),
      }),
    ],
  });
};

/** Tips, each with its own badge. */
const TIP_ICONS = [Car, Car, WavesIcon] as const;

export default function Beaches() {
  const { t, language } = useLanguage();
  const loc = useLocalizedHref();
  const data = useLoaderData<typeof loader>() as Awaited<ReturnType<typeof loader>> | undefined;
  const page = useRef<HTMLDivElement>(null);
  const [still, setStill] = useState(false);
  useSeaLive(page);
  const b = useBeachCopy();
  const km = (value: number) => formatKm(language, value, b.km);

  const privateBeaches = beachesBy("private");
  const chips = [
    fill(b.chips.private, { n: formatNumber(language, privateBeaches.length) }),
    fill(b.chips.wild, { n: formatNumber(language, BEACHES.length - privateBeaches.length) }),
    fill(b.chips.range, { min: km(MIN_BEACH_KM), max: km(MAX_BEACH_KM) }),
  ];

  return (
    <div ref={page} className="beaches-page min-h-screen flex flex-col overflow-x-clip" data-still={still ? "" : undefined}>
      <Navbar overlay />
      <main id="main-content" tabIndex={-1} className="flex-1">
        <PageHero
          image={HERO_PHOTO}
          chips={chips}
          title={b.title}
          lead={b.lead}
          actions={
            <a href="#coast-title" className="btn btn--sun press">
              {b.toCoast}
              <ArrowRight aria-hidden="true" />
            </a>
          }
          decor={
            <>
              <span className="phero__sun sea-anim" data-sea aria-hidden="true" />
              <Waves className="phero__waves" />
              <button
                type="button"
                className="sea-toggle press"
                aria-label={still ? b.play : b.pause}
                title={still ? b.play : b.pause}
                onClick={() => setStill((value) => !value)}
              >
                {still ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}
              </button>
            </>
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

        {/* ---------- The beach next door, on foot ---------- */}
        <section className="kit-section band-tint" aria-labelledby="next-door-title">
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

        {/* ---------- Private beaches ---------- */}
        <section className="kit-section" aria-labelledby="private-title">
          <div className="container">
            <div className="section-head rv">
              <h2 id="private-title" className="h-section">
                {b.private.title}
              </h2>
              <p className="lead">{b.private.lead}</p>
            </div>
            <ul className="beach-grid beach-grid--four rv-stagger">
              {privateBeaches.map((beach, i) => (
                <BeachCard
                  key={beach.id}
                  beach={beach}
                  index={i % 4}
                  heading="h3"
                  photoAlt={beach.photo ? t.landing.chapters.items[1].alt : undefined}
                />
              ))}
            </ul>
          </div>
        </section>

        {/* ---------- Wild beaches, east then west ---------- */}
        <section className="kit-section band-tint" aria-labelledby="wild-title">
          <div className="container">
            <div className="section-head rv">
              <h2 id="wild-title" className="h-section">
                {b.wild.title}
              </h2>
              <p className="lead">{b.wild.lead}</p>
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
          <Waves className="tips-band__top" flip />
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
          <Waves className="tips-band__bottom" />
        </section>

        <GuideRail id="beach-guides" title={b.guides.title} lead={b.guides.lead} guides={data?.guides ?? []} />
        <BookingClose />
      </main>
      <Footer />
    </div>
  );
}
