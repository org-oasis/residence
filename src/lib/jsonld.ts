import type { ApartmentProps } from "@/components/ApartmentCard";
import { fullNameOf } from "@/components/kit/apartment";
import {
  allApartments,
  contactInfo,
  googleMapsUrl,
  OPENED_IN,
  siteConfig,
} from "@/data/appData";
import {
  SEASON_RATES_DZD,
  tierForType,
  type TierKey,
} from "@/data/pricing";
import { licenceUrl, PLACE_PHOTOS, type PlacePhotoId } from "@/data/place-photos";
import { DEFAULT_LANG, dictFor, type Lang } from "@/lib/i18n";
import { SITE_URL } from "@/lib/seo";

type JsonLd = Record<string, unknown>;

const RESIDENCE_AMENITIES = [
  "Wi-Fi",
  "Air conditioning",
  "Free parking",
  "Equipped kitchen",
  "Washing machine",
  "Beach access (700 m)",
  "Family friendly",
  "Long-term stays welcome",
] as const;

function ensureTrailingSlash(url: string): string {
  // Skip if URL has a query/hash, or already ends with `/`.
  if (url.endsWith("/")) return url;
  if (url.includes("?") || url.includes("#")) return url;
  return `${url}/`;
}

const SITE_HOME = ensureTrailingSlash(SITE_URL);

/** The business, under one identifier wherever it is named. */
const LODGING_ID = `${SITE_URL}#lodging`;
const ALTERNATE_NAMES = ["Oasis Residence", "إقامة الواحة"];
const TELEPHONE = contactInfo.phone.primary;

/** The business as the author and publisher of what this site says. */
const BUSINESS_REFERENCE: JsonLd = {
  "@type": "LodgingBusiness",
  "@id": LODGING_ID,
  name: siteConfig.name,
  url: SITE_HOME,
  logo: { "@type": "ImageObject", url: `${SITE_URL}${siteConfig.logo}` },
};

/** Nightly rate envelope of a tier across the whole year, in DZD. */
function seasonRangeDzd(tier: TierKey): { low: number; high: number } {
  const rates = Object.values(SEASON_RATES_DZD).map((r) => r[tier]);
  return { low: Math.min(...rates), high: Math.max(...rates) };
}

const ALL_RATES_DZD = Object.values(SEASON_RATES_DZD).flatMap((r) =>
  Object.values(r),
);

/**
 * Nightly price band for one tier, published as AggregateOffer. A single
 * `price` would only carry the base-season rate — up to three times below the
 * summer rate — which reads as a wrong price in a rich result.
 * No `availability`: real availability comes from the booking calendar, so a
 * hardcoded `InStock` would be a claim the markup cannot honour.
 */
function buildAggregateOffer(tier: TierKey, url: string): JsonLd {
  const { low: lowPrice, high: highPrice } = seasonRangeDzd(tier);
  return {
    "@type": "AggregateOffer",
    businessFunction: "http://purl.org/goodrelations/v1#LeaseOut",
    // DZD is the published rate. The booking panel presents euros as an estimate.
    priceCurrency: "DZD",
    lowPrice,
    highPrice,
    url,
    priceSpecification: {
      "@type": "UnitPriceSpecification",
      minPrice: lowPrice,
      maxPrice: highPrice,
      priceCurrency: "DZD",
      unitCode: "DAY",
    },
  };
}

export function buildWebSite(): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}#website`,
    name: siteConfig.name,
    alternateName: ALTERNATE_NAMES,
    url: SITE_HOME,
    inLanguage: ["fr-FR", "en-US", "ar-DZ"],
    publisher: { "@id": LODGING_ID },
  };
}

export function buildLodgingBusiness(lang: Lang = DEFAULT_LANG): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "LodgingBusiness",
    "@id": LODGING_ID,
    name: siteConfig.name,
    alternateName: ALTERNATE_NAMES,
    url: SITE_HOME,
    image: allApartments.map((apt) => `${SITE_URL}${apt.image}`),
    logo: `${SITE_URL}${siteConfig.logoOnly}`,
    telephone: TELEPHONE,
    contactPoint: {
      "@type": "ContactPoint",
      telephone: TELEPHONE,
      contactType: "Reservations",
      availableLanguage: ["fr", "en", "ar"],
    },
    address: {
      "@type": "PostalAddress",
      streetAddress: contactInfo.address.street,
      addressLocality: contactInfo.address.locality,
      addressRegion: contactInfo.address.region,
      postalCode: contactInfo.address.postalCode,
      addressCountry: contactInfo.address.countryCode,
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: contactInfo.geo.latitude,
      longitude: contactInfo.geo.longitude,
    },
    checkinTime: "14:00",
    checkoutTime: "12:00",
    currenciesAccepted: "DZD, EUR",
    paymentAccepted: "CCP transfer, Cash",
    availableLanguage: ["fr", "en", "ar"],
    petsAllowed: false,
    // Spans the whole season grid, not just the base tier: the summer rate is
    // several times the low-season one and must be inside the advertised range.
    priceRange: `${Math.min(...ALL_RATES_DZD)}–${Math.max(...ALL_RATES_DZD)} DZD`,
    amenityFeature: RESIDENCE_AMENITIES.map((name) => ({
      "@type": "LocationFeatureSpecification",
      name,
      value: true,
    })),
    makesOffer: allApartments.map((apt) => {
      const url = `${SITE_URL}/${lang}/apartments/${apt.slug}/`;
      return {
        ...buildAggregateOffer(tierForType(apt.type), url),
        // A Product must carry its own price: here the price is on the offer around it.
        itemOffered: {
          "@type": "Apartment",
          "@id": url,
          name: fullNameOf(dictFor(lang), apt),
          accommodationCategory: apt.type,
          floorSize: {
            "@type": "QuantitativeValue",
            value: apt.size,
            unitCode: "MTK",
          },
          occupancy: {
            "@type": "QuantitativeValue",
            maxValue: apt.capacity,
          },
        },
      };
    }),
    sameAs: [
      googleMapsUrl,
      contactInfo.social.facebook,
      contactInfo.social.telegram,
    ].filter(Boolean),
  };
}

export interface BreadcrumbItem {
  name: string;
  url: string;
}

export function buildBreadcrumbList(items: BreadcrumbItem[]): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      // Append trailing slash so the URL matches the canonical (avoids GH Pages 301).
      item: ensureTrailingSlash(
        item.url.startsWith("http") ? item.url : `${SITE_URL}${item.url}`,
      ),
    })),
  };
}

/** The page that says who runs the residence and since when. */
export function aboutPageUrl(lang: Lang): string {
  return `${SITE_URL}/${lang}/a-propos/`;
}

export function buildAboutPage(lang: Lang, name: string): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    name,
    url: aboutPageUrl(lang),
    mainEntity: { ...BUSINESS_REFERENCE, foundingDate: String(OPENED_IN) },
  };
}

export interface BeachListInput {
  name: string;
  /** The page's own path, with its language and trailing slash. */
  pathname: string;
  beaches: readonly { name: string; anchor: string }[];
  /** Hotels and leisure parks on the same coast, listed after the beaches. */
  resorts?: readonly { name: string; anchor: string }[];
  /** Monuments, harbours, lighthouses and nature, listed last. */
  sights?: readonly { name: string; anchor: string }[];
}

/**
 * The attractions page as a list: the beaches nearest first, then the
 * resorts, then the other places to see. Each item points at its card on the page; no coordinates are
 * published, by the owner's choice.
 */
export function buildBeachList({ name, pathname, beaches, resorts = [], sights = [] }: BeachListInput): JsonLd {
  const url = `${SITE_URL}${pathname}`;
  const items = [
    ...beaches.map((beach) => ({ type: "Beach", ...beach })),
    ...resorts.map((resort) => ({ type: "Resort", ...resort })),
    ...sights.map((sight) => ({ type: "TouristAttraction", ...sight })),
  ];
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    url,
    numberOfItems: items.length,
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      item: { "@type": item.type, name: item.name, url: `${url}#${item.anchor}` },
    })),
  };
}

export interface RestaurantListInput {
  name: string;
  /** The page's own path, with its language and trailing slash. */
  pathname: string;
  restaurants: readonly {
    name: string;
    anchor: string;
    /** In the page's language; empty when the operator does not say. */
    cuisines: readonly string[];
    locality: string;
    /** Street address. */
    address?: string;
    /** A café, a snack bar or an ice-cream counter. */
    isLight?: boolean;
    phone?: string;
    /** Its own listing on Google Maps. */
    map?: string;
  }[];
}

/** The restaurants page as a list, nearest area first; each item points at its line on the page. */
export function buildRestaurantList({ name, pathname, restaurants }: RestaurantListInput): JsonLd {
  const url = `${SITE_URL}${pathname}`;
  const { region, countryCode } = contactInfo.address;
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    url,
    numberOfItems: restaurants.length,
    itemListOrder: "https://schema.org/ItemListOrderAscending",
    itemListElement: restaurants.map((restaurant, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      item: {
        "@type": restaurant.isLight ? "FoodEstablishment" : "Restaurant",
        name: restaurant.name,
        url: `${url}#${restaurant.anchor}`,
        ...(restaurant.cuisines.length > 0 && { servesCuisine: restaurant.cuisines }),
        ...(restaurant.phone && { telephone: restaurant.phone }),
        ...(restaurant.map && { hasMap: restaurant.map }),
        address: {
          "@type": "PostalAddress",
          ...(restaurant.address && { streetAddress: restaurant.address }),
          addressLocality: restaurant.locality,
          addressRegion: region,
          addressCountry: countryCode,
        },
      },
    })),
  };
}

/** The author and licence of each free photograph on a page, in the form Google Images reads. */
export function buildPhotoCredits(ids: readonly PlacePhotoId[], words: Readonly<Record<PlacePhotoId, { alt: string }>>): JsonLd {
  return {
    "@context": "https://schema.org",
    "@graph": ids.map((id) => {
      const { src, author, licence, source } = PLACE_PHOTOS[id];
      return {
        "@type": "ImageObject",
        contentUrl: `${SITE_URL}${src}`,
        caption: words[id].alt,
        creator: { "@type": id === "roman-theatre" ? "Organization" : "Person", name: author },
        creditText: `${author} / Wikimedia Commons`,
        copyrightNotice: author,
        license: licenceUrl(licence),
        acquireLicensePage: source,
      };
    }),
  };
}

export interface ApartmentSchemaInput {
  apartment: ApartmentProps;
  pathname: string;
  name: string;
  description: string;
}

export interface ArticleSchemaInput {
  url: string;
  headline: string;
  description: string;
  image: string;
  datePublished: string;
  dateModified: string;
  inLanguage: string;
  /** The page that says who writes here. */
  authorUrl: string;
  keywords?: string[];
}

export function buildArticleSchema({
  url,
  headline,
  description,
  image,
  datePublished,
  dateModified,
  inLanguage,
  authorUrl,
  keywords = [],
}: ArticleSchemaInput): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline,
    description,
    image: image.startsWith("http") ? image : `${SITE_URL}${image}`,
    datePublished,
    dateModified,
    inLanguage,
    keywords: keywords.length ? keywords.join(", ") : undefined,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": ensureTrailingSlash(url),
    },
    author: { ...BUSINESS_REFERENCE, url: authorUrl },
    publisher: BUSINESS_REFERENCE,
  };
}

export interface BlogPostingItem {
  url: string;
  headline: string;
  description: string;
  image: string;
  datePublished: string;
}

export function buildBlogSchema(
  blogUrl: string,
  posts: BlogPostingItem[],
  inLanguage: string,
): JsonLd {
  const url = ensureTrailingSlash(blogUrl);
  return {
    "@context": "https://schema.org",
    "@type": "Blog",
    "@id": url,
    url,
    name: `${siteConfig.name} — Blog`,
    inLanguage,
    publisher: BUSINESS_REFERENCE,
    blogPost: posts.map((p) => ({
      "@type": "BlogPosting",
      headline: p.headline,
      description: p.description,
      image: p.image.startsWith("http") ? p.image : `${SITE_URL}${p.image}`,
      datePublished: p.datePublished,
      url: ensureTrailingSlash(p.url),
    })),
  };
}

export function buildApartmentSchema({
  apartment,
  pathname,
  name,
  description,
}: ApartmentSchemaInput): JsonLd {
  const url = ensureTrailingSlash(`${SITE_URL}${pathname}`);
  const images = apartment.images.map((src) => `${SITE_URL}${src}`);

  return {
    "@context": "https://schema.org",
    // `offers` belongs to Product, not Apartment: without the second type the
    // whole price block is dropped by validators.
    "@type": ["Apartment", "Product"],
    "@id": url,
    name,
    description,
    url,
    image: images,
    floorSize: {
      "@type": "QuantitativeValue",
      value: apartment.size,
      unitCode: "MTK",
    },
    occupancy: {
      "@type": "QuantitativeValue",
      maxValue: apartment.capacity,
    },
    accommodationCategory: apartment.type,
    bed: { "@type": "BedDetails", numberOfBeds: apartment.beds },
    sameAs: apartment.airbnbLink,
    amenityFeature: apartment.features.map((f) => ({
      "@type": "LocationFeatureSpecification",
      name: f,
      value: true,
    })),
    containedInPlace: {
      "@type": "LodgingBusiness",
      "@id": LODGING_ID,
      name: siteConfig.name,
    },
    offers: buildAggregateOffer(tierForType(apartment.type), url),
  };
}
