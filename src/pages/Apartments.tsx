import { useRef, useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ApartmentCard from "@/components/ApartmentCard";
import { Button } from "@/components/ui/button";
import { ResponsiveImage } from "@/components/ResponsiveImage";
import { useLanguage } from "@/contexts/LanguageContext";
import { useApartmentFilters } from "@/hooks/useApartmentFilters";
import { useCatalogMotion } from "@/hooks/useCatalogMotion";
import { allApartments, PRICE_EUR_MIN, PRICE_EUR_MAX, PRICE_DZD_MIN, COMMON_FEATURES } from "@/data/appData";
import { getFeatureIcon } from "@/lib/iconUtils";
import { ArrowRight, ChevronDown, Filter, Parking } from "@/components/icons";
import CompareTable from "@/components/kit/CompareTable";
import Ticker from "@/components/kit/Ticker";
import { DZD_UNIT, fill, formatNumber } from "@/components/home/format";
import type { MetaFunction } from "react-router";
import { dictFor, isLang, DEFAULT_LANG, type Lang } from "@/lib/i18n";
import { buildMeta } from "@/lib/seo";
import { buildBreadcrumbList } from "@/lib/jsonld";
import "@/catalog.css";

const HERO_PHOTO = "/assets/7-F3/04.avif";
const TYPES = ["all", "Studio", "F2", "F3"] as const;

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
  const { grid, change } = useCatalogMotion();
  const [showFilters, setShowFilters] = useState(false);
  const firstFilter = useRef<HTMLButtonElement>(null);
  const copy = t.kit.catalog;
  const labels = t.apartments.filters;
  const { typeFilter, floorFilter, capacityMin, priceMax, filtered, floorOptions } = filters;

  const hasAdvancedFilters = floorFilter !== "all" || capacityMin !== "any" || priceMax !== PRICE_EUR_MAX;
  const hasFilters = typeFilter !== "all" || hasAdvancedFilters;
  const fromPrice = fill(copy.fromPrice, {
    price: formatNumber(language, PRICE_DZD_MIN),
    currency: DZD_UNIT[language],
    from: t.kit.bar.from,
    perNight: t.kit.bar.perNight,
  });
  const count = fill(copy.results, {
    count: formatNumber(language, filtered.length),
    total: formatNumber(language, allApartments.length),
  });

  function resetFromEmptyState() {
    firstFilter.current?.focus({ preventScroll: true });
    change(filters.reset);
  }

  return (
    <div className="min-h-screen flex flex-col overflow-x-clip">
      <Navbar />

      <main id="main-content" tabIndex={-1} className="flex-1">
        <section className="catalog-hero" aria-labelledby="page-title">
          <div className="container catalog-hero__grid">
            <div className="catalog-hero__copy">
              <h1 id="page-title">{t.apartments.title}</h1>
              <p className="catalog-hero__lead">{copy.lead}</p>
              <div className="catalog-hero__actions">
                <a className="btn btn--palm" href="#logements">
                  {copy.browse}
                  <ChevronDown aria-hidden="true" />
                </a>
                <a className="text-link" href="#compare">
                  {copy.compare}
                  <ArrowRight aria-hidden="true" />
                </a>
              </div>
              <ul className="catalog-hero__facts">
                <li>{fromPrice}</li>
                <li>{t.kit.detail.chipBeach}</li>
              </ul>
            </div>
            <figure className="catalog-hero__photo">
              <ResponsiveImage
                src={HERO_PHOTO}
                sizes="(min-width: 86rem) 740px, (min-width: 48rem) 52vw, calc(100vw - 2rem)"
                alt={copy.heroAlt}
                loading="eager"
              />
            </figure>
          </div>
        </section>

        <section id="logements" className="catalog-results container" aria-labelledby="catalog-results-title" tabIndex={-1}>
          <h2 id="catalog-results-title" className="sr-only">{t.kit.detail.pick}</h2>
          <div className="catalog-results__top">
            <p className="catalog-results__count" role="status">{count}</p>
            <Button
              type="button"
              variant="outline"
              className="catalog-interactive catalog-more"
              aria-expanded={showFilters}
              aria-controls="catalog-filters"
              data-active={hasAdvancedFilters || undefined}
              onClick={() => setShowFilters((open) => !open)}
            >
              <Filter aria-hidden="true" />
              {showFilters ? labels.hideFilters : copy.moreFilters}
              <ChevronDown aria-hidden="true" />
            </Button>
          </div>

          <fieldset className="catalog-interactive catalog-types">
            <legend className="sr-only">{t.labels.type}</legend>
            {TYPES.map((type) => (
              <button
                key={type}
                type="button"
                ref={type === "all" ? firstFilter : undefined}
                aria-label={type === "all" ? copy.all : undefined}
                aria-pressed={type === typeFilter}
                onClick={() => {
                  if (type !== typeFilter) change(() => filters.setTypeFilter(type));
                }}
              >
                {type === "all" ? copy.allShort : t.apartmentTypes[type]}
              </button>
            ))}
          </fieldset>

          <div id="catalog-filters" className="catalog-filters" hidden={!showFilters}>
            <div className="catalog-filters__fields">
              <label>
                {labels.floor}
                <select value={floorFilter} onChange={(event) => {
                  const value = event.currentTarget.value;
                  change(() => filters.setFloorFilter(value));
                }}>
                  {floorOptions.map((floor) => (
                    <option key={floor} value={floor}>
                      {floor === "all" ? labels.allFloors : t.floors[floor as keyof typeof t.floors] || floor}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                {labels.minCapacity}
                <select value={capacityMin} onChange={(event) => {
                  const value = event.currentTarget.value;
                  change(() => filters.setCapacityMin(value));
                }}>
                  <option value="any">{labels.allCapacities}</option>
                  {[2, 4, 6].map((value) => (
                    <option key={value} value={value}>{formatNumber(language, value)}+</option>
                  ))}
                </select>
              </label>
              <label>
                <span className="catalog-filters__range-title">
                  {labels.priceRange} <bdi>≤ €{formatNumber(language, priceMax)}</bdi>
                </span>
                <input
                  type="range"
                  aria-valuetext={`€${formatNumber(language, priceMax)}`}
                  min={PRICE_EUR_MIN}
                  max={PRICE_EUR_MAX}
                  value={priceMax}
                  onChange={(event) => {
                    const value = event.currentTarget.valueAsNumber;
                    change(() => filters.setPriceMax(value));
                  }}
                />
              </label>
            </div>
            <Button
              type="button"
              variant="outline"
              aria-disabled={!hasFilters}
              onClick={() => { if (hasFilters) change(filters.reset); }}
            >
              {labels.resetFilters}
            </Button>
          </div>

          <ul ref={grid} className="catalog-grid" hidden={filtered.length === 0}>
            {filtered.map((apartment) => (
              <li key={apartment.id} data-apartment-id={apartment.id}>
                <ApartmentCard apartment={apartment} />
              </li>
            ))}
          </ul>

          {filtered.length === 0 && (
            <div className="catalog-empty">
              <h3>{labels.noMatch}</h3>
              <p>{labels.adjustFilters}</p>
              <Button type="button" variant="outline" onClick={resetFromEmptyState}>{labels.resetFilters}</Button>
            </div>
          )}
        </section>

        <section className="catalog-amenities container" aria-labelledby="catalog-amenities-title">
          <h2 id="catalog-amenities-title">{t.apartments.commonFeaturesTitle}</h2>
          <ul>
            {COMMON_FEATURES.map((feature) => (
              <li key={feature}>
                {feature === "Parking" ? <Parking aria-hidden="true" /> : getFeatureIcon(feature, "size-4")}
                {feature === "Parking" ? t.hero.features.freeParking : t.features[feature as keyof typeof t.features] || feature}
              </li>
            ))}
          </ul>
        </section>

        <Ticker />

        <section id="compare" className="kit-section band-tint catalog-comparison" aria-labelledby="list-compare">
          <div className="container">
            <div className="section-head">
              <h2 id="list-compare" className="h-section">{t.kit.compare.title}</h2>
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
