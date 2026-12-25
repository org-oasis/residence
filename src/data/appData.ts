import { TIERS } from "./pricing";

/**
 * Features partagées par TOUS les logements de la résidence.
 * Affichées en haut de la page Apartments comme bandeau "Tous nos logements contiennent...".
 * Filtrées de l'affichage par carte pour éviter la duplication ; seuls les features
 * spécifiques (F2-jacuzzi: Jacuzzi + Sauna ; F3: Volets, Balcon, Microwave, Terrace, Dishwasher) restent visibles sur la card.
 */
export const COMMON_FEATURES = [
  "Wi-Fi",
  "TV",
  "Kitchen",
  "Bathroom",
  "Air Conditioning",
  "Refrigerator",
  "Oven",
  "Stove",
  "Freezer",
  "Washing Machine",
  "Parking",
] as const;

export interface Apartment {
  id: string;
  slug: string;
  name: string;
  description: string;
  priceeur: number;
  pricedz: number;
  capacity: number;
  /** Beds of any size, sofas made up as beds included, as the Airbnb listing counts them. */
  beds: number;
  size: number;
  image: string;
  images: string[];
  floor: number;
  type: string;
  features: string[];
  airbnbLink?: string;
  /**
   * What the Airbnb listing shows, read by hand in December 2026. Never put
   * it in the structured data: these are another site's reviews.
   */
  airbnbRating?: number;
  contactPhone?: string;
}

export const allApartments: Apartment[] = [
  {
    id: "1",
    name: "apartment1_name",
    description: "apartment1_description",
    priceeur: TIERS.studio.eur,
    pricedz: TIERS.studio.dzd,
    capacity: TIERS.studio.capacity,
    beds: 2,
    size: 23,
    image: "/assets/1-STUDIO/01.avif",
    images: [
      "/assets/1-STUDIO/01.avif",
      "/assets/1-STUDIO/02.avif",
      "/assets/1-STUDIO/03.avif",
      "/assets/1-STUDIO/04.avif",
    ],
    floor: 1,
    type: "Studio",
    features: ["Wi-Fi", "TV", "Kitchen", "Bathroom", "Air Conditioning", "Refrigerator", "Oven", "Stove", "Freezer", "Washing Machine"],
    airbnbLink: "https://www.airbnb.fr/rooms/1210309363040804447",
    airbnbRating: 4.72,
    contactPhone: "213561472990",
    slug: "studio-deluxe-1"
  },
  {
    id: "2",
    name: "apartment2_name",
    description: "apartment2_description",
    priceeur: TIERS.f2.eur,
    pricedz: TIERS.f2.dzd,
    capacity: TIERS.f2.capacity,
    beds: 3,
    size: 33,
    image: "/assets/2-F2/01.avif",
    images: [
      "/assets/2-F2/01.avif",
      "/assets/2-F2/02.avif",
      "/assets/2-F2/03.avif",
      "/assets/2-F2/04.avif",
      "/assets/2-F2/05.avif",
      "/assets/2-F2/06.avif",
      "/assets/2-F2/07.avif",
    ],
    floor: 1,
    type: "F2",
    features: ["Wi-Fi", "TV", "Kitchen", "Bathroom", "Air Conditioning", "Refrigerator", "Oven", "Stove", "Freezer", "Washing Machine"],
    airbnbLink: "https://www.airbnb.fr/rooms/1403490902913383980",
    airbnbRating: 4.69,
    contactPhone: "213561472990",
    slug: "f2-classique-2"
  },
  {
    id: "3",
    name: "apartment3_name",
    description: "apartment3_description",
    priceeur: TIERS.f2jacuzzi.eur,
    pricedz: TIERS.f2jacuzzi.dzd,
    capacity: TIERS.f2jacuzzi.capacity,
    beds: 3,
    size: 44,
    image: "/assets/3-F2/01.avif",
    images: [
      "/assets/3-F2/01.avif",
      "/assets/3-F2/02.avif",
      "/assets/3-F2/03.avif",
      "/assets/3-F2/06.avif",
      "/assets/3-F2/05.avif",
      "/assets/3-F2/04.avif",
      "/assets/3-F2/07.avif",
      "/assets/3-F2/08.avif",
      "/assets/3-F2/09.avif",
      "/assets/3-F2/10.avif",
    ],
    floor: 1,
    type: "F2-jacuzzi",
    features: ["Wi-Fi", "TV", "Kitchen", "Bathroom", "Air Conditioning", "Refrigerator", "Oven", "Stove", "Freezer", "Washing Machine", "Jacuzzi", "Sauna"],
    airbnbLink: "https://www.airbnb.fr/rooms/1406477130010047362",
    airbnbRating: 4.85,
    contactPhone: "213561472990",
    slug: "f2-jacuzzi-3"
  },
  {
    id: "4",
    name: "apartment4_name",
    description: "apartment4_description",
    priceeur: TIERS.f2.eur,
    pricedz: TIERS.f2.dzd,
    capacity: TIERS.f2.capacity,
    beds: 3,
    size: 33,
    image: "/assets/4-F2/01.avif",
    images: [
      "/assets/4-F2/01.avif",
      "/assets/4-F2/02.avif",
      "/assets/4-F2/03.avif",
      "/assets/4-F2/04.avif",
      "/assets/4-F2/05.avif",
      "/assets/4-F2/06.avif",
    ],
    floor: 2,
    type: "F2",
    features: ["Wi-Fi", "TV", "Kitchen", "Bathroom", "Air Conditioning", "Refrigerator", "Oven", "Stove", "Freezer", "Washing Machine"],
    airbnbLink: "https://www.airbnb.fr/h/residence-oasis-4-f2-moderne",
    airbnbRating: 4.63,
    contactPhone: "213561472990",
    slug: "f2-moderne-4"
  },
  {
    id: "5",
    name: "apartment5_name",
    description: "apartment5_description",
    priceeur: TIERS.f2.eur,
    pricedz: TIERS.f2.dzd,
    capacity: TIERS.f2.capacity,
    beds: 3,
    size: 33,
    // The bedspread in 01 and 03 carries a brand name: they come last until the bedroom is photographed again.
    image: "/assets/5-F2/06.avif",
    images: [
      "/assets/5-F2/06.avif",
      "/assets/5-F2/04.avif",
      "/assets/5-F2/02.avif",
      "/assets/5-F2/08.avif",
      "/assets/5-F2/05.avif",
      "/assets/5-F2/01.avif",
      "/assets/5-F2/03.avif",
      "/assets/5-F2/09.avif",
      "/assets/5-F2/07.avif",
    ],
    floor: 2,
    type: "F2",
    features: ["Wi-Fi", "TV", "Kitchen", "Bathroom", "Air Conditioning", "Refrigerator", "Oven", "Stove", "Freezer", "Washing Machine"],
    airbnbLink: "https://www.airbnb.fr/h/residence-oasis-5-f2-moderne",
    airbnbRating: 4.81,
    contactPhone: "213561472990",
    slug: "f2-moderne-5"
  },
  {
    id: "6",
    name: "apartment6_name",
    description: "apartment6_description",
    priceeur: TIERS.f2.eur,
    pricedz: TIERS.f2.dzd,
    capacity: TIERS.f2.capacity,
    beds: 3,
    size: 36,
    image: "/assets/6-F2/01.avif",
    images: [
      "/assets/6-F2/01.avif",
      "/assets/6-F2/03.avif",
      "/assets/6-F2/02.avif",
      "/assets/6-F2/04.avif",
    ],
    floor: 2,
    type: "F2",
    features: ["Wi-Fi", "TV", "Kitchen", "Bathroom", "Air Conditioning", "Refrigerator", "Oven", "Stove", "Freezer", "Washing Machine"],
    airbnbLink: "https://www.airbnb.fr/h/residence-oasis-6-f2-moderne",
    airbnbRating: 4.62,
    contactPhone: "213561472990",
    slug: "f2-deluxe-6"
  },
  {
    id: "7",
    name: "apartment7_name",
    description: "apartment7_description",
    priceeur: TIERS.f3.eur,
    pricedz: TIERS.f3.dzd,
    capacity: TIERS.f3.capacity,
    beds: 6,
    size: 132,
    image: "/assets/7-F3/01.avif",
    images: [
      "/assets/7-F3/01.avif",
      "/assets/7-F3/04.avif",
      "/assets/7-F3/09.avif",
      "/assets/7-F3/06.avif",
      "/assets/7-F3/03.avif",
      "/assets/7-F3/11.avif",
      "/assets/7-F3/10.avif",
      "/assets/7-F3/02.avif",
      "/assets/7-F3/12.avif",
      "/assets/7-F3/05.avif",
      "/assets/7-F3/08.avif",
      "/assets/7-F3/07.avif",
      "/assets/7-F3/13.avif",
    ],
    floor: 3,
    type: "F3",
    features: ["Wi-Fi", "Kitchen", "Bathroom", "Air Conditioning", "Refrigerator", "Oven", "Stove", "Freezer", "Washing Machine", "TV", "Microwave", "Terrace", "Dishwasher", "Electric Shutters", "Private Balcony"],
    airbnbLink: "https://www.airbnb.fr/h/residence-oasis-7-f3-terrasse-privee",
    airbnbRating: 5,
    contactPhone: "213561472990",
    slug: "f3-terrasse-7"
  },
];

/** What a gallery photograph shows; the page names it in its own language (`t.gallery.subjects`). */
export type GallerySubject =
  | "living" | "dining" | "kitchen" | "bedroom" | "bathroom" | "toilet" | "jacuzzi" | "terrace"
  | "television" | "coffeeMachine" | "airConditioner"
  | "rusicaPark" | "marinaDor" | "jeanneDarc";

export interface GalleryPhoto {
  id: number;
  src: string;
  category: "apartments" | "proximity";
  subject: GallerySubject;
  /** The apartment's id, on apartment photographs. */
  apartment?: string;
}

export const galleryImages: readonly GalleryPhoto[] = [
  // Studio Deluxe (Apartment 1)
  { id: 101, src: '/assets/1-STUDIO/01.avif', category: 'apartments', subject: 'living', apartment: '1' },
  { id: 102, src: '/assets/1-STUDIO/02.avif', category: 'apartments', subject: 'kitchen', apartment: '1' },
  { id: 103, src: '/assets/1-STUDIO/03.avif', category: 'apartments', subject: 'bathroom', apartment: '1' },
  { id: 104, src: '/assets/1-STUDIO/04.avif', category: 'apartments', subject: 'coffeeMachine', apartment: '1' },

  // F2 Double Classique (Apartment 2)
  { id: 201, src: '/assets/2-F2/01.avif', category: 'apartments', subject: 'living', apartment: '2' },
  { id: 202, src: '/assets/2-F2/02.avif', category: 'apartments', subject: 'kitchen', apartment: '2' },
  { id: 203, src: '/assets/2-F2/03.avif', category: 'apartments', subject: 'bedroom', apartment: '2' },
  { id: 204, src: '/assets/2-F2/04.avif', category: 'apartments', subject: 'bathroom', apartment: '2' },
  { id: 205, src: '/assets/2-F2/05.avif', category: 'apartments', subject: 'television', apartment: '2' },
  { id: 206, src: '/assets/2-F2/06.avif', category: 'apartments', subject: 'coffeeMachine', apartment: '2' },
  { id: 207, src: '/assets/2-F2/07.avif', category: 'apartments', subject: 'airConditioner', apartment: '2' },

  // F2 Suite Jacuzzi (Apartment 3)
  { id: 301, src: '/assets/3-F2/01.avif', category: 'apartments', subject: 'jacuzzi', apartment: '3' },
  { id: 302, src: '/assets/3-F2/02.avif', category: 'apartments', subject: 'bedroom', apartment: '3' },
  { id: 303, src: '/assets/3-F2/03.avif', category: 'apartments', subject: 'bedroom', apartment: '3' },
  { id: 306, src: '/assets/3-F2/06.avif', category: 'apartments', subject: 'living', apartment: '3' },
  { id: 305, src: '/assets/3-F2/05.avif', category: 'apartments', subject: 'kitchen', apartment: '3' },
  { id: 304, src: '/assets/3-F2/04.avif', category: 'apartments', subject: 'bathroom', apartment: '3' },
  { id: 307, src: '/assets/3-F2/07.avif', category: 'apartments', subject: 'bedroom', apartment: '3' },
  { id: 308, src: '/assets/3-F2/08.avif', category: 'apartments', subject: 'television', apartment: '3' },
  { id: 309, src: '/assets/3-F2/09.avif', category: 'apartments', subject: 'coffeeMachine', apartment: '3' },
  { id: 310, src: '/assets/3-F2/10.avif', category: 'apartments', subject: 'airConditioner', apartment: '3' },

  // F2 Moderne (Apartment 4)
  { id: 401, src: '/assets/4-F2/01.avif', category: 'apartments', subject: 'bedroom', apartment: '4' },
  { id: 402, src: '/assets/4-F2/02.avif', category: 'apartments', subject: 'living', apartment: '4' },
  { id: 403, src: '/assets/4-F2/03.avif', category: 'apartments', subject: 'kitchen', apartment: '4' },
  { id: 404, src: '/assets/4-F2/04.avif', category: 'apartments', subject: 'kitchen', apartment: '4' },
  { id: 405, src: '/assets/4-F2/05.avif', category: 'apartments', subject: 'bathroom', apartment: '4' },
  { id: 406, src: '/assets/4-F2/06.avif', category: 'apartments', subject: 'bathroom', apartment: '4' },

  // F2 Moderne (Apartment 5)
  { id: 506, src: '/assets/5-F2/06.avif', category: 'apartments', subject: 'living', apartment: '5' },
  { id: 504, src: '/assets/5-F2/04.avif', category: 'apartments', subject: 'living', apartment: '5' },
  { id: 502, src: '/assets/5-F2/02.avif', category: 'apartments', subject: 'kitchen', apartment: '5' },
  { id: 508, src: '/assets/5-F2/08.avif', category: 'apartments', subject: 'kitchen', apartment: '5' },
  { id: 505, src: '/assets/5-F2/05.avif', category: 'apartments', subject: 'kitchen', apartment: '5' },
  { id: 501, src: '/assets/5-F2/01.avif', category: 'apartments', subject: 'bedroom', apartment: '5' },
  { id: 503, src: '/assets/5-F2/03.avif', category: 'apartments', subject: 'bedroom', apartment: '5' },
  { id: 509, src: '/assets/5-F2/09.avif', category: 'apartments', subject: 'bedroom', apartment: '5' },
  { id: 507, src: '/assets/5-F2/07.avif', category: 'apartments', subject: 'bathroom', apartment: '5' },

  // F2 Deluxe Double (Apartment 6)
  { id: 601, src: '/assets/6-F2/01.avif', category: 'apartments', subject: 'kitchen', apartment: '6' },
  { id: 603, src: '/assets/6-F2/03.avif', category: 'apartments', subject: 'living', apartment: '6' },
  { id: 602, src: '/assets/6-F2/02.avif', category: 'apartments', subject: 'bedroom', apartment: '6' },
  { id: 604, src: '/assets/6-F2/04.avif', category: 'apartments', subject: 'bathroom', apartment: '6' },

  // F3 Deluxe Suite Private Terrace (Apartment 7)
  { id: 701, src: '/assets/7-F3/01.avif', category: 'apartments', subject: 'kitchen', apartment: '7' },
  { id: 704, src: '/assets/7-F3/04.avif', category: 'apartments', subject: 'dining', apartment: '7' },
  { id: 709, src: '/assets/7-F3/09.avif', category: 'apartments', subject: 'dining', apartment: '7' },
  { id: 706, src: '/assets/7-F3/06.avif', category: 'apartments', subject: 'living', apartment: '7' },
  { id: 703, src: '/assets/7-F3/03.avif', category: 'apartments', subject: 'bedroom', apartment: '7' },
  { id: 711, src: '/assets/7-F3/11.avif', category: 'apartments', subject: 'bedroom', apartment: '7' },
  { id: 710, src: '/assets/7-F3/10.avif', category: 'apartments', subject: 'bedroom', apartment: '7' },
  { id: 702, src: '/assets/7-F3/02.avif', category: 'apartments', subject: 'bedroom', apartment: '7' },
  { id: 712, src: '/assets/7-F3/12.avif', category: 'apartments', subject: 'bathroom', apartment: '7' },
  { id: 705, src: '/assets/7-F3/05.avif', category: 'apartments', subject: 'toilet', apartment: '7' },
  { id: 708, src: '/assets/7-F3/08.avif', category: 'apartments', subject: 'terrace', apartment: '7' },
  { id: 707, src: '/assets/7-F3/07.avif', category: 'apartments', subject: 'terrace', apartment: '7' },
  { id: 713, src: '/assets/7-F3/13.avif', category: 'apartments', subject: 'terrace', apartment: '7' },

  // Common images
  { id: 91, src: '/assets/COMMON/01.avif', category: 'proximity', subject: 'rusicaPark' },
  { id: 92, src: '/assets/COMMON/02.avif', category: 'proximity', subject: 'jeanneDarc' },
  { id: 93, src: '/assets/COMMON/03.avif', category: 'proximity', subject: 'marinaDor' },
  { id: 94, src: '/assets/COMMON/04.avif', category: 'proximity', subject: 'rusicaPark' },
  { id: 95, src: '/assets/COMMON/05.avif', category: 'proximity', subject: 'jeanneDarc' },
];

// Testimonials data
export interface Testimonial {
  id: number;
  name: string;
  location: string;
  avatar: string;
  originalContent: string;
  translatedContent: string;
  rating: number;
}

export const testimonials: Testimonial[] = [
  {
    id: 1,
    name: 'Zakaria',
    location: 'Saint-Priest, France',
    avatar: '/assets/logo.avif',
    originalContent: 'Parfait tout l\'appartement nickel, l\'hôte très sympa merci',
    translatedContent: 'Perfect, the apartment was spotless, the host was very nice, thank you',
    rating: 5
  },
  {
    id: 2,
    name: 'Ranya',
    location: 'Monaco',
    avatar: '/assets/logo.avif',
    originalContent: 'Le logement était impeccable, très propre et conforme à la description ainsi qu\'aux photos. On s\'y sent tout de suite bien. L\'hôtel est très agréable, bien situé et parfaitement entretenu. Merci pour ce super séjour !',
    translatedContent: 'The accommodation was impeccable, very clean and in line with the description and photos. You feel at home right away. The hotel is very pleasant, well located and perfectly maintained. Thank you for this great stay!',
    rating: 5
  },
  {
    id: 3,
    name: 'Keltoum',
    location: 'France',
    avatar: '/assets/logo.avif',
    originalContent: 'Nous avons passé un excellent séjour dans cette location !',
    translatedContent: '',
    rating: 5
  },
];

// Contact information
export const contactInfo = {
  address: {
    street: "Villa N°17, Route Bouzaaroura",
    locality: "Filfila",
    region: "Skikda",
    postalCode: "21000",
    country: "Algérie",
    countryCode: "DZ",
  },
  phone: {
    primary: "+213 5 61 47 29 90",
  },
  social: {
    facebook: "https://www.facebook.com/residence.oasis.21/",
    whatsapp: "https://wa.me/213561472990",
    telegram: "https://t.me/residence_oasis"
  },
  /** The pin of the residence on Google Maps, not the centre of the embedded map. */
  geo: {
    latitude: 36.8943125,
    longitude: 7.0256875,
  },
  map: {
    embedUrl: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d1213.5907643681207!2d7.024805984390581!3d36.894184300337336!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x12f1cd7a86daeb77%3A0xbfbebfabf4bdedec!2sR%C3%A9sidence%20Oasis!5e0!3m2!1sen!2sdz!4v1752252755553!5m2!1sen!2sdz"
  }
};

// Lookup helpers
export function getApartmentBySlug(slug: string): Apartment | undefined {
  return allApartments.find((a) => a.slug === slug);
}

// Derived price bounds — single source of truth for the catalogue,
// the locale SEO descriptions and the structured data. Editing pricing.ts propagates here automatically.
export const PRICE_EUR_MIN = Math.min(...allApartments.map((a) => a.priceeur));
export const PRICE_EUR_MAX = Math.max(...allApartments.map((a) => a.priceeur));
export const PRICE_DZD_MIN = Math.min(...allApartments.map((a) => a.pricedz));

// Google Maps / GBP listing — single source of truth for the location URL
export const googleMapsUrl = "https://maps.app.goo.gl/yzCbNecz2QeQAXCC6";

/**
 * Google rating, read from the listing itself — never invented, and never fed
 * to schema.org: Google rejects a business publishing a rating about itself,
 * and a fabricated one risks a manual action against the whole domain. This is
 * display only, always shown next to a link so a visitor can check it.
 * `count` stays null until the real number is read from the Google Business
 * dashboard; the public listing page does not show it.
 */
export const googleReviews: { rating: number; count: number | null; url: string } = {
  rating: 4.7,
  count: null,
  url: googleMapsUrl,
};

// Site configuration
/** The year the residence welcomed its first guests (owner). */
export const OPENED_IN = 2025;

export const siteConfig = {
  name: "Résidence Oasis",
  description: "Seven furnished apartments in Filfila, Skikda, 600 m from the beach.",
  logo: "/assets/logo.avif",
  logoOnly: "/assets/logo-only.avif",
  heroImage: "/assets/COMMON/00-background.avif",
  heroImage2: "/assets/COMMON/02-background.avif",
  heroImage3: "/assets/COMMON/01-background.avif"
};
