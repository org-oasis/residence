import type { PlacePhotoId } from "./place-photos";

/**
 * Where to eat near the residence, in Filfila, in Skikda and in Stora.
 *
 * - Rusica Park: rusicapark.com/restaurants, and Bunmo Food, chosen by the owner
 * - Royal Tulip: the hotel's restaurant page
 *   The owner confirmed in December 2026 that both complexes are open to
 *   people who do not stay there. Their restaurants carry no Google link: they
 *   are found inside the complex.
 * - Everywhere else: well-known places, rated 3.7 or more on Google. They were
 *   compared in December 2026 on Google Maps, Facebook, Tripadvisor and
 *   Restaurant Guru. Two were kept for another reason: Mama Louiza (3.4), by
 *   far the best-known table of Stora, and Pacifique, asked for by the owner.
 *
 * What each one cooks comes from its operator's site or page, from its Google
 * listing and the photos of its menu, or from its reviews. The owner gave the
 * speciality of La Voûte Romaine, Ennassim and Restaurant Mama (December 2026).
 * A place whose dishes could not be confirmed is left out.
 *
 * The ratings were read on Google Maps, by hand, on 24 December 2026. They are
 * shown with that date and left out of the structured data: they are Google's,
 * not ours. Prices are not published.
 */
export type RestaurantArea = "rusica-park" | "royal-tulip" | "filfila" | "larbi-ben-mhidi" | "skikda" | "stora";

export type Cuisine =
  | "algerian"
  | "traditional"
  | "international"
  | "mediterranean"
  | "french"
  | "italian"
  | "fish"
  | "grill"
  | "meat"
  | "chicken"
  | "pizza"
  | "burger"
  | "american"
  | "snack"
  | "iceCream";

export type RestaurantId =
  | "el-qaada"
  | "le-grand-bleu"
  | "mars-sur-mer"
  | "mega-grill"
  | "carth-ago"
  | "the-chicnn"
  | "bunmo-food"
  | "simbad"
  | "snack-aqua-park"
  | "carlo-gelato"
  | "symphony"
  | "toscana-mia"
  | "steak-house"
  | "belle-vue"
  | "machaoui-abou-youssef"
  | "ennassim"
  | "restaurant-mama"
  | "amer-el-jijli"
  | "marmella"
  | "jeanne-darc"
  | "la-fontaine"
  | "mega-bon"
  | "l-oriental"
  | "kings-corner"
  | "steak-house-safari"
  | "le-confidentiel-prime"
  | "faites-comme-chez-vous"
  | "la-sirene"
  | "le-doyen"
  | "megalodon"
  | "l-austral-burger"
  | "westburger"
  | "mama-louiza"
  | "la-voute-romaine"
  | "oued-mdini"
  | "docks-meal"
  | "le-dauphin"
  | "la-grande-vague"
  | "pacifique"
  | "palais-de-la-mediterranee";

/** A place on Google Maps. */
export interface GoogleListing {
  /** The name as Google writes it. */
  name: string;
  placeId: string;
  /** Out of five. */
  rating: number;
  /** The listing, and so its rating, is the one of the hotel around the restaurant. */
  isHotel?: true;
}

export interface Restaurant {
  id: RestaurantId;
  /** The name as the operator writes it, the same in every language. */
  name: string;
  area: RestaurantArea;
  /** What it is known for: at least one. */
  cuisines: readonly [Cuisine, ...Cuisine[]];
  /** A café, a snack bar or an ice-cream counter rather than a restaurant. */
  light?: boolean;
  /** The town, when it is not the one of the area. */
  locality?: string;
  /** The number the place publishes, in international form. */
  phone?: string;
  /** Its listing; absent inside a complex. */
  google?: GoogleListing;
}

export interface Area {
  id: RestaurantArea;
  /** The place name of its postal address. */
  locality: string;
  /** Distance from the residence, in km, where one is confirmed. */
  km?: number;
  /** Every address stands inside one complex, which anybody may enter. */
  isComplex?: boolean;
  /** A photograph of the place, never presented as one of its restaurants. */
  photo?: { own: string } | { free: PlacePhotoId };
  /** A blog article about this place, by slug. */
  guide?: string;
}

/** Nearest first. */
export const AREAS: readonly Area[] = [
  { id: "rusica-park", locality: "Filfila", km: 0.6, isComplex: true, photo: { own: "/assets/COMMON/04.avif" }, guide: "rusica-park-filfila" },
  { id: "royal-tulip", locality: "Filfila", km: 1, isComplex: true, photo: { own: "/assets/COMMON/03.avif" } },
  { id: "filfila", locality: "Filfila" },
  { id: "larbi-ben-mhidi", locality: "Larbi Ben M’hidi", guide: "quartier-jeanne-darc-skikda" },
  { id: "skikda", locality: "Skikda", km: 20, photo: { free: "regional-theatre" }, guide: "restaurants-halal-skikda" },
  { id: "stora", locality: "Stora", km: 22, photo: { free: "stora-harbour" }, guide: "poisson-frais-stora" },
];

export const RESTAURANTS: readonly Restaurant[] = [
  { id: "el-qaada", name: "El Qaada", area: "rusica-park", cuisines: ["algerian"] },
  { id: "le-grand-bleu", name: "Le Grand Bleu", area: "rusica-park", cuisines: ["algerian", "international"] },
  { id: "mars-sur-mer", name: "Mars Sur Mer", area: "rusica-park", cuisines: ["fish"] },
  { id: "mega-grill", name: "Méga Grill", area: "rusica-park", cuisines: ["grill"] },
  { id: "carth-ago", name: "Carth AGO", area: "rusica-park", cuisines: ["traditional"] },
  { id: "the-chicnn", name: "The Chicn’n", area: "rusica-park", cuisines: ["chicken"] },
  { id: "bunmo-food", name: "Bunmo Food", area: "rusica-park", cuisines: ["american"], phone: "+213 557 75 96 67" },
  { id: "simbad", name: "SIMBAD", area: "rusica-park", cuisines: ["snack"], light: true },
  { id: "snack-aqua-park", name: "Snack Aqua Park", area: "rusica-park", cuisines: ["snack"], light: true },
  { id: "carlo-gelato", name: "Carlo Gelato", area: "rusica-park", cuisines: ["iceCream"], light: true },
  { id: "symphony", name: "Symphony", area: "royal-tulip", cuisines: ["mediterranean", "international"] },
  { id: "toscana-mia", name: "Toscana Mia", area: "royal-tulip", cuisines: ["italian", "algerian"] },
  { id: "steak-house", name: "Steak House", area: "royal-tulip", cuisines: ["grill", "fish"] },
  {
    id: "belle-vue",
    name: "Belle Vue",
    area: "filfila",
    cuisines: ["french", "fish", "pizza"],
    phone: "+213 790 72 02 09",
    google: { name: "Hotel Belle Vue Skikda", placeId: "ChIJsXT9XpzN8RIRgHPSiQV4FTE", rating: 4.6, isHotel: true },
  },
  {
    id: "machaoui-abou-youssef",
    name: "Machaoui Abou Youssef",
    area: "filfila",
    cuisines: ["grill"],
    phone: "+213 795 64 35 29",
    google: { name: "مشاوي أبو يوسف21", placeId: "ChIJ4X8-4RfN8RIR2QYLCXyLZpc", rating: 5 },
  },
  {
    id: "ennassim",
    name: "Ennassim",
    area: "filfila",
    cuisines: ["grill"],
    google: { name: "مطعم النسيم", placeId: "ChIJzf0NOQDN8RIRQVntr9QcQX4", rating: 4.5 },
  },
  {
    id: "restaurant-mama",
    name: "Restaurant Mama",
    area: "filfila",
    cuisines: ["grill"],
    phone: "+213 557 21 17 76",
    google: { name: "مطعم ماما", placeId: "ChIJS4QVWwDN8RIRRISX2eRc2ls", rating: 4 },
  },
  {
    id: "amer-el-jijli",
    name: "Amer El Jijli",
    area: "filfila",
    cuisines: ["pizza"],
    phone: "+213 558 98 85 83",
    google: { name: "Pizzeria Amer EL Jijli", placeId: "ChIJX2gW4nPN8RIRrL8J1_72dgk", rating: 4.2 },
  },
  {
    id: "marmella",
    name: "Marmella",
    area: "filfila",
    cuisines: ["pizza"],
    phone: "+213 559 87 29 17",
    google: { name: "Marmella", placeId: "ChIJDbiDc0jN8RIREvfHdQ2IP3U", rating: 4.5 },
  },
  {
    id: "jeanne-darc",
    name: "Jeanne d’Arc",
    area: "larbi-ben-mhidi",
    cuisines: ["fish"],
    phone: "+213 676 55 62 36",
    google: { name: "Jeanne D'arc Skikda", placeId: "ChIJ4eHshnDO8RIRxumSSPsH1QY", rating: 4.2 },
  },
  {
    id: "la-fontaine",
    name: "La Fontaine",
    area: "larbi-ben-mhidi",
    cuisines: ["fish", "grill", "pizza"],
    phone: "+213 550 47 28 10",
    google: { name: "Restaurant la fontaine", placeId: "ChIJS2EdDabN8RIR2q8I-Sn7GLE", rating: 3.8 },
  },
  {
    id: "mega-bon",
    name: "Méga Bon",
    area: "larbi-ben-mhidi",
    cuisines: ["grill", "burger"],
    google: { name: "Méga Bon Restaurant", placeId: "ChIJ_yvt-vPP8RIR40fIKMdL3lg", rating: 4.3 },
  },
  {
    id: "l-oriental",
    name: "L’Oriental",
    area: "skikda",
    cuisines: ["traditional", "fish"],
    phone: "+213 540 77 57 33",
    google: { name: "L'oriental", placeId: "ChIJfZlpAejF8RIR_u9BDMZZ3aQ", rating: 4.4 },
  },
  {
    id: "kings-corner",
    name: "King’s Corner",
    area: "skikda",
    cuisines: ["algerian", "international"],
    phone: "+213 39 39 55 99",
    google: { name: "Hotel Corner King's Skikda", placeId: "ChIJK1A_aQDF8RIRJdVJlhLQ5pA", rating: 4.4, isHotel: true },
  },
  {
    id: "steak-house-safari",
    name: "Steak House Safari",
    area: "skikda",
    cuisines: ["grill"],
    locality: "El Hadaiek",
    google: { name: "Steak House Safari Skikda", placeId: "ChIJ20C5co_H8RIR9sJCk8JA5jU", rating: 4.3 },
  },
  {
    id: "le-confidentiel-prime",
    name: "Le Confidentiel Prime",
    area: "skikda",
    cuisines: ["meat"],
    phone: "+213 38 76 28 05",
    google: { name: "Le confidentiel prime", placeId: "ChIJ8-j7QQvF8RIRojjdEBoiU2w", rating: 4 },
  },
  {
    id: "faites-comme-chez-vous",
    name: "Faites Comme Chez Vous",
    area: "skikda",
    cuisines: ["fish", "algerian"],
    phone: "+213 792 44 33 29",
    google: { name: "Faites Comme chez vous", placeId: "ChIJtaEoaFDF8RIR9C-onF93QPk", rating: 3.7 },
  },
  {
    id: "la-sirene",
    name: "La Sirène",
    area: "skikda",
    cuisines: ["fish"],
    phone: "+213 770 60 87 97",
    google: { name: "Restaurant La Sirène", placeId: "ChIJcyv9ZA_F8RIRJBNFsSgMQ4E", rating: 3.7 },
  },
  {
    id: "le-doyen",
    name: "Le Doyen",
    area: "skikda",
    cuisines: ["pizza"],
    phone: "+213 38 76 40 29",
    google: { name: "Le doyen", placeId: "ChIJlyJdOGrF8RIR73ezpg1Gs9A", rating: 4.2 },
  },
  {
    id: "megalodon",
    name: "Megalodon",
    area: "skikda",
    cuisines: ["pizza"],
    phone: "+213 795 16 84 29",
    google: { name: "Megalodon", placeId: "ChIJKTUptVLF8RIRslntwuhJB_M", rating: 4 },
  },
  {
    id: "l-austral-burger",
    name: "L’Austral Burger",
    area: "skikda",
    cuisines: ["burger", "meat"],
    phone: "+213 542 01 21 44",
    google: { name: "L’austral burger", placeId: "ChIJf0SfdwDF8RIRS-_Udfhi-aE", rating: 4.3 },
  },
  {
    id: "westburger",
    name: "WestBurger",
    area: "skikda",
    cuisines: ["burger"],
    phone: "+213 658 53 91 66",
    google: { name: "WestBurger", placeId: "ChIJc5LgnCnF8RIRrE4XLjbQQiY", rating: 4 },
  },
  {
    id: "mama-louiza",
    name: "Mama Louiza",
    area: "stora",
    cuisines: ["fish", "algerian"],
    phone: "+213 794 70 40 61",
    google: { name: "Restaurant Mama Louiza", placeId: "ChIJe-ws4yHF8RIRGn3Ac2pGJ8U", rating: 3.4 },
  },
  {
    id: "la-voute-romaine",
    name: "La Voûte Romaine",
    area: "stora",
    cuisines: ["grill"],
    phone: "+213 794 21 78 90",
    google: { name: "La Voute Romaine", placeId: "ChIJM6lrKx7F8RIRO5gpZosx0CI", rating: 4.8 },
  },
  {
    id: "oued-mdini",
    name: "Oued Mdini",
    area: "stora",
    cuisines: ["grill", "fish"],
    phone: "+213 781 23 35 93",
    google: { name: "Restaurant Oued Mdini - Ravin des Lions", placeId: "ChIJDbcRIyfF8RIRxVaMRwuJBLg", rating: 4.6 },
  },
  {
    id: "docks-meal",
    name: "Dock’s Meal",
    area: "stora",
    cuisines: ["meat", "burger", "pizza"],
    phone: "+213 550 80 99 88",
    google: { name: "Dock's Meal", placeId: "ChIJZ-yX2fLF8RIR2PbwG-YiodM", rating: 4.5 },
  },
  {
    id: "le-dauphin",
    name: "Le Dauphin",
    area: "stora",
    cuisines: ["fish", "traditional"],
    phone: "+213 38 75 65 45",
    google: { name: "Restaurant le Dauphin", placeId: "ChIJ7TOhLB7F8RIR0BrFE3Uuy3M", rating: 4 },
  },
  {
    id: "la-grande-vague",
    name: "La Grande Vague",
    area: "stora",
    cuisines: ["fish"],
    phone: "+213 794 51 02 93",
    google: { name: "Restaurant La Grande Vague", placeId: "ChIJc6gXlx_F8RIRVP23qoAhs4M", rating: 3.9 },
  },
  {
    id: "pacifique",
    name: "Pacifique",
    area: "stora",
    cuisines: ["meat", "fish"],
    phone: "+213 770 98 98 39",
    google: { name: "Restaurant Pacifique", placeId: "ChIJvWGbTAnF8RIRygdOUE2cuqA", rating: 4 },
  },
  {
    id: "palais-de-la-mediterranee",
    name: "Palais de la Méditerranée",
    area: "stora",
    cuisines: ["fish"],
    phone: "+213 559 47 93 29",
    google: { name: "Palais de la Méditerranée", placeId: "ChIJ65h1Sm_F8RIRre9QIkChjxU", rating: 3.8 },
  },
];

/** Opens the listing itself; Google falls back on the name if the id ever changes. */
export const googleMapsLink = ({ name, placeId }: GoogleListing): string =>
  `https://www.google.com/maps/search/?${new URLSearchParams({ api: "1", query: `${name}, Skikda`, query_place_id: placeId })}`;

export const restaurantsIn = (area: RestaurantArea): Restaurant[] => RESTAURANTS.filter((r) => r.area === area);

export const areaAnchor = (id: RestaurantArea): string => `restaurants-${id}`;
export const restaurantAnchor = (id: RestaurantId): string => `restaurant-${id}`;
