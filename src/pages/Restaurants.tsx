import type { CSSProperties } from "react";
import { useLoaderData, type LoaderFunctionArgs, type MetaFunction } from "react-router";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PageHero from "@/components/kit/PageHero";
import GuideRail from "@/components/kit/GuideRail";
import FaqList from "@/components/kit/FaqList";
import IconBadge from "@/components/kit/IconBadge";
import { placePhotoCopy, usePlacePhotoCopy } from "@/components/kit/placePhotoCopy";
import BookingClose from "@/components/home/BookingClose";
import { ChevronDown, CookingPot, MapPin, Phone } from "@/components/icons";
import { fill, formatNumber } from "@/components/home/format";
import { formatKm } from "@/components/beaches/km";
import AreaSection from "@/components/restaurants/AreaSection";
import { restaurantCopy, useRestaurantCopy } from "@/components/restaurants/useRestaurantCopy";
import { useLanguage } from "@/contexts/LanguageContext";
import { PLACE_PHOTOS, type PlacePhotoId } from "@/data/place-photos";
import { AREAS, RESTAURANTS, areaAnchor, googleMapsLink, restaurantAnchor, restaurantsIn } from "@/data/restaurants";
import { RESTAURANT_GUIDES } from "@/data/guides";
import { loadGuides } from "@/lib/blog.server";
import { dictFor, isLang, DEFAULT_LANG, type Lang } from "@/lib/i18n";
import { buildBreadcrumbList, buildPhotoCredits, buildRestaurantList } from "@/lib/jsonld";
import { buildMeta, photoShareImage } from "@/lib/seo";
import "@/beaches.css";
import "@/restaurants.css";

const HERO_PHOTO: PlacePhotoId = "filfila-sunset";
/** Shared links show the residence's own photo of Rusica Park, which needs no credit beside it. */
const SHARE_PHOTO = "/assets/COMMON/04.avif";
/** Every free photograph on this page, in reading order. */
const PAGE_PHOTOS: readonly PlacePhotoId[] = [HERO_PHOTO, ...AREAS.flatMap(({ photo }) => (photo && "free" in photo ? [photo.free] : []))];
const NEAREST_KM = AREAS[0].km ?? 0;

export function loader({ params }: LoaderFunctionArgs) {
  const lang: Lang = isLang(params.lang) ? params.lang : DEFAULT_LANG;
  return { guides: loadGuides(lang, RESTAURANT_GUIDES) };
}

export { shouldRevalidate } from "@/lib/revalidate";

export const meta: MetaFunction = ({ params }) => {
  const lang: Lang = isLang(params.lang) ? params.lang : DEFAULT_LANG;
  const t = dictFor(lang);
  const copy = restaurantCopy(lang);
  return buildMeta({
    lang,
    pathname: "/restaurants",
    title: t.seo.restaurants.title,
    description: t.seo.restaurants.description,
    image: photoShareImage(SHARE_PHOTO),
    imageAlt: copy.areas["rusica-park"].alt,
    jsonLd: [
      buildBreadcrumbList([
        { name: t.nav.home, url: `/${lang}` },
        { name: t.nav.restaurants, url: `/${lang}/restaurants` },
      ]),
      buildRestaurantList({
        name: copy.title,
        pathname: `/${lang}/restaurants/`,
        restaurants: AREAS.flatMap(({ id: area, locality }) =>
          restaurantsIn(area).map(({ id, name, cuisines, light, locality: town, phone, google }) => ({
            name,
            anchor: restaurantAnchor(id),
            cuisines: cuisines.map((cuisine) => copy.cuisines[cuisine]),
            locality: town ?? locality,
            isLight: light,
            phone,
            map: google && googleMapsLink(google),
          })),
        ),
      }),
      buildPhotoCredits(PAGE_PHOTOS, placePhotoCopy(lang).photos),
    ],
  });
};

const TIP_ICONS = [MapPin, Phone, CookingPot] as const;

export default function Restaurants() {
  const { t, language } = useLanguage();
  const data = useLoaderData<typeof loader>() as Awaited<ReturnType<typeof loader>> | undefined;
  const r = useRestaurantCopy();
  const { photos } = usePlacePhotoCopy();
  const count = formatNumber(language, RESTAURANTS.length);

  return (
    <div className="restaurants-page min-h-screen flex flex-col overflow-x-clip">
      <Navbar />
      <main id="main-content" tabIndex={-1} className="flex-1">
        <PageHero
          image={PLACE_PHOTOS[HERO_PHOTO].src}
          imageAlt={photos[HERO_PHOTO].alt}
          chips={[fill(r.chips.count, { n: count }), fill(r.chips.walk, { distance: formatKm(language, NEAREST_KM, t.beaches) }), r.chips.kinds]}
          title={r.title}
          lead={fill(r.lead, { n: count })}
          actions={
            <a href={`#${areaAnchor(AREAS[0].id)}`} className="btn btn--sun press">
              {r.toList}
              <ChevronDown aria-hidden="true" />
            </a>
          }
        />

        {AREAS.map((area, i) => (
          <AreaSection key={area.id} area={area} tint={i % 2 === 1} />
        ))}

        <section className="tips-band band-palm" aria-labelledby="tips-title">
          <div className="container">
            <h2 id="tips-title" className="h-section rv">
              {r.tips.title}
            </h2>
            <ul className="tips rv-stagger">
              {r.tips.items.map((tip, i) => {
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

        <section className="kit-section" aria-labelledby="faq-title">
          <div className="container">
            <div className="section-head section-head--center rv">
              <h2 id="faq-title" className="h-section">
                {r.faq.title}
              </h2>
            </div>
            <FaqList items={r.faq.items} />
          </div>
        </section>

        <GuideRail id="restaurant-guides" title={r.guides.title} lead={r.guides.lead} guides={data?.guides ?? []} tint />
        <BookingClose />
      </main>
      <Footer />
    </div>
  );
}
