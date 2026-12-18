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
  buildFaqPage,
  buildLodgingBusiness,
  buildOrganization,
  buildWebSite,
} from "@/lib/jsonld";

const HOME_FAQ_KEYS = [
  "checkInOut",
  "parking",
  "pets",
  "restaurant",
  "capacity",
  "amenities",
] as const;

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
      buildLodgingBusiness(),
      buildFaqPage(
        HOME_FAQ_KEYS.map((key) => ({
          question: t.contact.questions[key].question,
          answer: t.contact.questions[key].answer,
        })),
      ),
    ],
  });
};

/**
 * The home page, in the order a guest decides: where it is and what it costs
 * (hero), why here (statement), which apartment (board), what a day looks
 * like (chapters), what is included, what guests said, how far things are,
 * and how to book. The wrapper clips sideways overflow with overflow-x: clip,
 * never hidden, so the pinned chapters keep their sticky frame.
 */
export default function Index() {
  return (
    <div className="min-h-screen flex flex-col overflow-x-clip">
      <Navbar overlay />
      <main className="flex-1">
        <HomeHero />
        <Statement />
        <ApartmentBoard />
        <PhotoChapters />
        <HomeAmenities />
        <HomeReviews />
        <HomeWhere />
        <BookingClose />
      </main>
      <Footer />
    </div>
  );
}
