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
import type { MetaFunction } from "react-router";
import { dictFor, isLang, DEFAULT_LANG, type Lang } from "@/lib/i18n";
import { buildMeta } from "@/lib/seo";
import {
  buildLodgingBusiness,
  buildOrganization,
  buildWebSite,
} from "@/lib/jsonld";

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
  return (
    <div className="min-h-screen flex flex-col overflow-x-clip">
      <Navbar overlay />
      <main id="main-content" tabIndex={-1} className="home flex-1">
        <HomeHero />
        <Statement />
        <PhotoChapters />
        <ApartmentBoard />
        <HomeAmenities />
        <HomeReviews />
        <HomeWhere />
        <BookingClose />
      </main>
      <Footer />
    </div>
  );
}
