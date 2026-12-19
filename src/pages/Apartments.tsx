import { useState, type CSSProperties } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ApartmentCard from "@/components/ApartmentCard";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { useLanguage } from "@/contexts/LanguageContext";
import { useApartmentFilters } from "@/hooks/useApartmentFilters";
import { allApartments, PRICE_EUR_MIN, PRICE_EUR_MAX, PRICE_DZD_MIN, COMMON_FEATURES } from "@/data/appData";
import { getFeatureIcon } from "@/lib/iconUtils";
import { ChevronDown, ChevronUp, Filter, Parking, Snowflake, Utensils, Whatsapp, Wifi } from "@/components/icons";
import PageHero from "@/components/kit/PageHero";
import IconBadge, { type BadgeDeco } from "@/components/kit/IconBadge";
import CompareTable from "@/components/kit/CompareTable";
import { whatsappHref } from "@/components/kit/whatsapp";
import { DZD_UNIT, fill, formatNumber } from "@/components/home/format";
import type { MetaFunction } from "react-router";
import { dictFor, isLang, DEFAULT_LANG, type Lang } from "@/lib/i18n";
import { buildMeta } from "@/lib/seo";
import { buildBreadcrumbList } from "@/lib/jsonld";

/** The F3's living room: the widest interior the residence has. */
const HERO_PHOTO = "/assets/7-F3/01.avif";
/** Four amenities every apartment shares, lifted into the strip; the others follow as pills. */
const STRIP = [
  { feature: "Wi-Fi", Icon: Wifi, deco: "rings" },
  { feature: "Air Conditioning", Icon: Snowflake, deco: "dots" },
  { feature: "Kitchen", Icon: Utensils, deco: "rays" },
  { feature: "Parking", Icon: Parking, deco: "rings" },
] as const satisfies ReadonlyArray<{ feature: (typeof COMMON_FEATURES)[number]; Icon: unknown; deco: BadgeDeco }>;
const REST = COMMON_FEATURES.filter((f) => !STRIP.some((s) => s.feature === f));

export const meta: MetaFunction = ({ params }) => {
  const lang: Lang = isLang(params.lang) ? params.lang : DEFAULT_LANG;
  const t = dictFor(lang);
  return buildMeta({
    lang,
    pathname: "/apartments",
    title: t.seo.apartments.title,
    description: t.seo.apartments.description,
    image: "/og/og-apartments.png",
    jsonLd: [
      buildBreadcrumbList([
        { name: t.nav.home, url: `/${lang}` },
        { name: t.nav.apartments, url: `/${lang}/apartments` },
      ]),
    ],
  });
};

export default function Apartments() {
  const { t, language } = useLanguage();
  const filters = useApartmentFilters();
  const [showFilters, setShowFilters] = useState<boolean>(false);
  const {
    typeFilter,
    floorFilter,
    priceMax,
    capacityMin,
    setTypeFilter,
    setFloorFilter,
    setPriceMax,
    setCapacityMin,
    reset: resetFilters,
    filtered: filteredApartments,
    floorOptions: floors,
  } = filters;

  const unit = DZD_UNIT[language];
  // "Parking" has no entry in the features dictionary; the hero's own label says it.
  const featureLabel = (feature: string) =>
    feature === "Parking"
      ? t.hero.features.freeParking
      : t.features[feature as keyof typeof t.features] || feature;
  const fromPrice = `${t.kit.bar.from} ${formatNumber(language, PRICE_DZD_MIN)} ${unit} ${t.kit.bar.perNight}`;

  return (
    <div className="min-h-screen flex flex-col overflow-x-clip">
      <Navbar overlay />

      <main id="main-content" tabIndex={-1} className="flex-1">
        <PageHero
          title={t.apartments.title}
          lead={t.apartments.subtitle}
          image={HERO_PHOTO}
          chips={[fromPrice, fill(t.kit.count.apartments, { n: allApartments.length }), t.kit.detail.chipBeach]}
          actions={
            <>
              <a className="btn-split" href={whatsappHref(t.contact.messagePrefix)} target="_blank" rel="noopener noreferrer">
                <span className="btn-split__do">
                  <Whatsapp aria-hidden="true" />
                  {t.kit.bar.bookOn}
                </span>
              </a>
              <a className="btn btn--glass press" href="#compare">
                {t.kit.compare.title}
              </a>
            </>
          }
        />

        {/* What every apartment has: lifted over the hero, then the rest as pills. */}
        <div className="container">
          <h2 className="sr-only">{t.apartments.commonFeaturesTitle}</h2>
          <ul className="strip">
            {STRIP.map(({ feature, Icon, deco }) => (
              <li key={feature} className="strip__item">
                <IconBadge icon={<Icon />} deco={deco} />
                <h3 className="strip__title">{featureLabel(feature)}</h3>
              </li>
            ))}
          </ul>
          <ul className="mt-8 flex flex-wrap justify-center gap-2 rv">
            {REST.map((feature) => (
              <li key={feature} className="chip">
                {getFeatureIcon(feature, "h-4 w-4")}
                {featureLabel(feature)}
              </li>
            ))}
          </ul>
        </div>

        {/* Filter Toggle Section */}
        <section className="pt-12 pb-6 border-b">
          <div className="container">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Filter className="w-6 h-6" />
                <span className="font-medium">{t.apartments.filters.showing} {filteredApartments.length} {t.apartments.filters.of} {allApartments.length} {t.apartments.filters.accommodations}</span>
              </div>
              <Button
                variant="outline"
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center gap-2"
              >
                {showFilters ? (
                  <>
                    <ChevronUp className="w-6 h-6" />
                    {t.apartments.filters.hideFilters}
                  </>
                ) : (
                  <>
                    <ChevronDown className="w-6 h-6" />
                    {t.apartments.filters.showFilters}
                  </>
                )}
              </Button>
            </div>

            {/* Collapsible Filter Section */}
            {showFilters && (
              <div className="mt-6 animate-fade-in">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Apartment Type Filter */}
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      {t.labels.type}
                    </label>
                    <Select value={typeFilter} onValueChange={setTypeFilter}>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder={t.labels.type} />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">{t.apartments.filters.allTypes}</SelectItem>
                        <SelectItem value="Studio">{t.apartmentTypes.Studio}</SelectItem>
                        <SelectItem value="F2">{t.apartmentTypes.F2}</SelectItem>
                        <SelectItem value="F3">{t.apartmentTypes.F3}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Floor Filter */}
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      {t.apartments.filters.floor}
                    </label>
                    <Select value={floorFilter} onValueChange={setFloorFilter}>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder={t.apartments.filters.floor} />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">{t.apartments.filters.allFloors}</SelectItem>
                        {floors.filter(f => f !== "all").map(floor => (
                          <SelectItem key={floor} value={floor}>
                            {t.floors[floor as keyof typeof t.floors] || floor}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Capacity Filter — P1 Karim et P3 Fatima cherchent "6+ personnes" */}
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      {t.apartments.filters.minCapacity}
                    </label>
                    <Select value={capacityMin} onValueChange={setCapacityMin}>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder={t.apartments.filters.allCapacities} />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="any">{t.apartments.filters.allCapacities}</SelectItem>
                        <SelectItem value="2">2+</SelectItem>
                        <SelectItem value="4">4+</SelectItem>
                        <SelectItem value="6">6+</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Price Range — un seul slider (€ canonique, DZD suit le tier) */}
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      {t.apartments.filters.priceRange}: ≤ €{priceMax}
                    </label>
                    <Slider
                      defaultValue={[PRICE_EUR_MAX]}
                      min={PRICE_EUR_MIN}
                      max={PRICE_EUR_MAX}
                      step={5}
                      value={[priceMax]}
                      onValueChange={([val]) => setPriceMax(val)}
                      className="my-4"
                    />
                  </div>

                </div>

                <div className="flex justify-end mt-6">
                  <Button
                    variant="outline"
                    onClick={() => {
                      resetFilters();
                    }}
                  >
                    {t.apartments.filters.resetFilters}
                  </Button>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Apartments Grid */}
        <section className="section pt-10 pb-20">
          <div className="container">
            {filteredApartments.length > 0 ? (
              <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 rv-stagger">
                {filteredApartments.map((apartment, index) => (
                  <li key={apartment.id} style={{ "--i": index % 3 } as CSSProperties}>
                    <ApartmentCard apartment={apartment} />
                  </li>
                ))}
              </ul>
            ) : (
              <div className="text-center py-12 animate-fade-in">
                <h3 className="text-xl font-semibold mb-2">{t.apartments.filters.noMatch}</h3>
                <p className="text-muted-foreground mb-6">{t.apartments.filters.adjustFilters}</p>
                <Button
                  variant="outline"
                  onClick={() => {
                    resetFilters();
                  }}
                >
                  {t.apartments.filters.resetFilters}
                </Button>
              </div>
            )}
          </div>
        </section>

        <section id="compare" className="kit-section band-tint" aria-labelledby="list-compare">
          <div className="container">
            <div className="section-head rv">
              <h2 id="list-compare" className="h-section">
                {t.kit.compare.title}
              </h2>
              <p className="lead">{t.kit.compare.lead}</p>
            </div>
            <CompareTable headingId="list-compare" />
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
