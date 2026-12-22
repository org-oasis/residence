import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import HomeHero from "@/components/home/HomeHero";
import Statement from "@/components/home/Statement";
import ApartmentBoard from "@/components/home/ApartmentBoard";
import PhotoChapters from "@/components/home/PhotoChapters";
import HomeAmenities from "@/components/home/HomeAmenities";
import HomeReviews from "@/components/home/HomeReviews";
import HomeWhere from "@/components/home/HomeWhere";
import BookingClose from "@/components/home/BookingClose";
import GuideRail from "@/components/kit/GuideRail";
import Ticker from "@/components/kit/Ticker";
import { useLoaderData } from "react-router";
import type { LoaderFunctionArgs, MetaFunction } from "react-router";
import { useLanguage } from "@/contexts/LanguageContext";
import { HOME_GUIDES } from "@/data/guides";
import { loadGuides } from "@/lib/blog.server";
import { dictFor, isLang, DEFAULT_LANG, type Lang } from "@/lib/i18n";
import { buildMeta } from "@/lib/seo";
import {
  buildLodgingBusiness,
  buildOrganization,
  buildWebSite,
} from "@/lib/jsonld";

/** Only the four guide cards are serialized, never the blog index. */
export function loader({ params }: LoaderFunctionArgs) {
  const lang: Lang = isLang(params.lang) ? params.lang : DEFAULT_LANG;
  return { guides: loadGuides(lang, HOME_GUIDES) };
}

export const meta: MetaFunction = ({ params }) => {
  const lang: Lang = isLang(params.lang) ? params.lang : DEFAULT_LANG;
  const t = dictFor(lang);
  return buildMeta({
    lang,
    pathname: "",
    title: t.seo.home.title,
    description: t.seo.home.description,
    image: "/og/og-home.png",
    jsonLd: [
      buildWebSite(),
      buildOrganization(),
      buildLodgingBusiness(lang),
    ],
  });
};

/**
 * Let guests see the coast and explore a day in Filfila before comparing
 * apartments. The wrapper clips sideways overflow without creating a second
 * scrolling container for the sticky apartment preview.
 */
export default function Index() {
  const data = useLoaderData<typeof loader>() as Awaited<ReturnType<typeof loader>> | undefined;
  const { t } = useLanguage();
  return (
    <div className="min-h-screen flex flex-col overflow-x-clip">
      <Navbar overlay />
      <main id="main-content" tabIndex={-1} className="home flex-1">
        <HomeHero />
        <Ticker />
        <Statement />
        <PhotoChapters />
        <ApartmentBoard />
        <HomeAmenities />
        <HomeReviews />
        <HomeWhere />
        <GuideRail id="home-guides" title={t.kit.guides.homeTitle} lead={t.kit.guides.homeLead} guides={data?.guides ?? []} tint />
        <BookingClose />
      </main>
      <Footer />
    </div>
  );
}
