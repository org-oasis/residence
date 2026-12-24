import type { PlacePhotoId } from "./place-photos";

/**
 * Restaurants near the residence, in Skikda and in Stora. A name is listed
 * when the owner asked for it, or when its operator's own site or a named
 * press article was read in December 2026:
 * - Rusica Park: rusicapark.com/restaurants
 * - Royal Tulip: the hotel's restaurant page
 * - La Fontaine: the hotel's site (archived copy of August 2026) and its menu
 * - Le Titanic: hotel-le-titanic.com
 * - King's Corner: the hotel's restaurant page
 * - Mama Louiza: Ultra Algeria, 16 August 2024
 * - Pacifique and the 25 places whose only source is their Google Maps listing
 *   (Bunmo Food, Twenty One Burger, those of Skikda after King's Corner, the
 *   last ones of Stora): chosen by the owner in December 2026
 *
 * The ratings were read on Google Maps, by hand, on 24 December 2026. They are
 * shown with that date and left out of the structured data: they are Google's,
 * not ours. A place without a rating had no
 * review that day. The operators' restaurants inside Rusica Park and the Royal
 * Tulip have no listing of their own, so their area carries the one of the
 * complex.
 *
 * Prices are not published, and hours only where the operator gives them.
 * Whether a complex serves people who do not sleep there is not confirmed, so
 * the page asks the reader to call first.
 */
export type RestaurantArea = "rusica-park" | "royal-tulip" | "larbi-ben-mhidi" | "skikda" | "stora";

export type Cuisine =
  | "algerian"
  | "traditional"
  | "international"
  | "mediterranean"
  | "italian"
  | "fish"
  | "grill"
  | "chicken"
  | "pizza"
  | "snack"
  | "iceCream"
  | "burger"
  | "fastFood"
  | "american"
  | "thai";

export type RestaurantId =
  | "el-qaada"
  | "mars-sur-mer"
  | "le-grand-bleu"
  | "mega-grill"
  | "carth-ago"
  | "the-chicnn"
  | "simbad"
  | "snack-aqua-park"
  | "carlo-gelato"
  | "symphony"
  | "toscana-mia"
  | "steak-house"
  | "la-fontaine"
  | "le-titanic"
  | "kings-corner"
  | "mama-louiza"
  | "pacifique"
  | "bunmo-food"
  | "twenty-one-burger"
  | "l-oriental"
  | "steak-house-safari"
  | "new-day"
  | "le-confidentiel-prime"
  | "megalodon"
  | "positano"
  | "zen-box"
  | "thaisty-crousty"
  | "my-burger"
  | "king-burger-ski"
  | "tommy-burger"
  | "parina-burger"
  | "smash-haus"
  | "big-burger-new"
  | "l-austral-burger"
  | "house-of-burgers"
  | "westburger"
  | "le-mixx"
  | "mister-food"
  | "happy-food"
  | "la-voute-romaine"
  | "oued-mdini"
  | "docks-meal";

/** A place on Google Maps. */
export interface GoogleListing {
  /** The name as Google writes it. */
  name: string;
  placeId: string;
  /** Out of five; absent while nobody has reviewed the place. */
  rating?: number;
}

export interface Restaurant {
  id: RestaurantId;
  /** The name as the operator writes it, the same in every language. */
  name: string;
  area: RestaurantArea;
  /** Empty when neither the operator nor its listing says what it cooks. */
  cuisines: readonly Cuisine[];
  /** A café, a snack bar or an ice-cream counter rather than a restaurant. */
  light?: boolean;
  /** The town, when it is not the one of the area. */
  locality?: string;
  /** Street address, the same in every language. */
  address?: string;
  /** The number the operator publishes, in international form. */
  phone?: string;
  google?: GoogleListing;
}

export interface Area {
  id: RestaurantArea;
  /** The place name of its postal address. */
  locality: string;
  /** Distance from the residence, in km, where one is confirmed. */
  km?: number;
  /** A photograph of the place, never presented as one of its restaurants. */
  photo?: { own: string } | { free: PlacePhotoId };
  /** The listing of the complex, when its restaurants have none. */
  google?: GoogleListing;
  /** A blog article about this place, by slug. */
  guide?: string;
}

/** Nearest first. */
export const AREAS: readonly Area[] = [
  {
    id: "rusica-park",
    locality: "Filfila",
    km: 0.6,
    photo: { own: "/assets/COMMON/04.avif" },
    google: { name: "Rusica Park", placeId: "ChIJ5wytDJnN8RIR3k2TX5wLSFA", rating: 3.7 },
    guide: "rusica-park-filfila",
  },
  {
    id: "royal-tulip",
    locality: "Filfila",
    km: 1,
    photo: { own: "/assets/COMMON/03.avif" },
    google: { name: "Royal Tulip Skikda", placeId: "ChIJVYSRipbN8RIRzpgUgGfD0js", rating: 3.9 },
  },
  { id: "larbi-ben-mhidi", locality: "Larbi Ben M’hidi", guide: "quartier-jeanne-darc-skikda" },
  { id: "skikda", locality: "Skikda", km: 20, photo: { free: "skikda-port" }, guide: "restaurants-halal-skikda" },
  { id: "stora", locality: "Stora", km: 22, photo: { free: "stora-harbour" }, guide: "poisson-frais-stora" },
];

export const RESTAURANTS: readonly Restaurant[] = [
  { id: "el-qaada", name: "El Qaada", area: "rusica-park", cuisines: ["algerian"] },
  { id: "le-grand-bleu", name: "Le Grand Bleu", area: "rusica-park", cuisines: ["algerian", "international"] },
  { id: "mars-sur-mer", name: "Mars Sur Mer", area: "rusica-park", cuisines: ["fish"] },
  { id: "mega-grill", name: "Méga Grill", area: "rusica-park", cuisines: ["grill"] },
  { id: "carth-ago", name: "Carth AGO", area: "rusica-park", cuisines: ["traditional"] },
  { id: "the-chicnn", name: "The Chicn’n", area: "rusica-park", cuisines: ["chicken"] },
  { id: "simbad", name: "SIMBAD", area: "rusica-park", cuisines: ["snack"], light: true },
  { id: "snack-aqua-park", name: "Snack Aqua Park", area: "rusica-park", cuisines: ["snack"], light: true },
  { id: "carlo-gelato", name: "Carlo Gelato", area: "rusica-park", cuisines: ["iceCream"], light: true },
  {
    id: "bunmo-food",
    name: "Bunmo Food",
    area: "rusica-park",
    cuisines: ["american"],
    phone: "+213 557 75 96 67",
    google: { name: "Bunmo food", placeId: "ChIJdzhnBgDN8RIRAxuFut3jpVo" },
  },
  { id: "symphony", name: "Symphony", area: "royal-tulip", cuisines: ["mediterranean", "international"] },
  { id: "toscana-mia", name: "Toscana Mia", area: "royal-tulip", cuisines: ["italian", "algerian"] },
  { id: "steak-house", name: "Steak House", area: "royal-tulip", cuisines: ["grill", "fish"] },
  {
    id: "la-fontaine",
    name: "La Fontaine",
    area: "larbi-ben-mhidi",
    cuisines: ["fish", "grill", "pizza"],
    phone: "+213 550 47 28 10",
    google: { name: "Restaurant la fontaine", placeId: "ChIJS2EdDabN8RIR2q8I-Sn7GLE", rating: 3.8 },
  },
  {
    id: "le-titanic",
    name: "Le Titanic",
    area: "larbi-ben-mhidi",
    cuisines: [],
    phone: "+213 30 83 84 85",
    google: { name: "Restaurant Titanic", placeId: "ChIJ-VHzLQDP8RIRkc_2LF7lCWg", rating: 3 },
  },
  {
    id: "twenty-one-burger",
    name: "Twenty One Burger",
    area: "larbi-ben-mhidi",
    cuisines: ["burger"],
    phone: "+213 775 09 30 81",
    google: { name: "Twenty one burger", placeId: "ChIJIZVAhfXN8RIRLifbFZwGdWA" },
  },
  {
    id: "kings-corner",
    name: "King’s Corner",
    area: "skikda",
    cuisines: ["algerian", "international"],
    phone: "+213 39 39 55 99",
    google: { name: "Hotel Corner King's Skikda", placeId: "ChIJK1A_aQDF8RIRJdVJlhLQ5pA", rating: 4.4 },
  },
  {
    id: "l-oriental",
    name: "L’Oriental",
    area: "skikda",
    cuisines: [],
    address: "Mahmoud Nafir",
    phone: "+213 540 77 57 33",
    google: { name: "L'oriental", placeId: "ChIJfZlpAejF8RIR_u9BDMZZ3aQ", rating: 4.4 },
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
    id: "new-day",
    name: "New Day",
    area: "skikda",
    cuisines: [],
    address: "Mahmoud Nafir",
    phone: "+213 38 76 53 55",
    google: { name: "New Day Skikda", placeId: "ChIJ98f9CJ3F8RIRs2TUnwtqx70", rating: 4.3 },
  },
  {
    id: "le-confidentiel-prime",
    name: "Le Confidentiel Prime",
    area: "skikda",
    cuisines: [],
    phone: "+213 38 76 28 05",
    google: { name: "Le confidentiel prime", placeId: "ChIJ8-j7QQvF8RIRojjdEBoiU2w", rating: 4 },
  },
  {
    id: "megalodon",
    name: "Megalodon",
    area: "skikda",
    cuisines: [],
    phone: "+213 795 16 84 29",
    google: { name: "Megalodon", placeId: "ChIJKTUptVLF8RIRslntwuhJB_M", rating: 4 },
  },
  {
    id: "positano",
    name: "Positano",
    area: "skikda",
    cuisines: [],
    address: "Les Arcades, 5 rue Mustapha Ferroukhi",
    google: { name: "Positano Skikda", placeId: "ChIJaXe-4J3F8RIRgWieoWFCvk4" },
  },
  {
    id: "zen-box",
    name: "Zen Box",
    area: "skikda",
    cuisines: [],
    phone: "+213 560 36 65 01",
    google: { name: "Zen Box", placeId: "ChIJc4fGCMbF8RIR6OWSfzFuIww", rating: 4.6 },
  },
  {
    id: "thaisty-crousty",
    name: "Thaisty Crousty",
    area: "skikda",
    cuisines: ["thai"],
    phone: "+213 564 06 42 55",
    google: { name: "Thaisty Crousty - Skikda", placeId: "ChIJfzP-QQDF8RIRiVF6s9qD_QM", rating: 4.7 },
  },
  {
    id: "my-burger",
    name: "MY Burger",
    area: "skikda",
    cuisines: ["burger"],
    address: "31 avenue Bachir Boukadoum",
    phone: "+213 669 04 20 29",
    google: { name: "MY Burger", placeId: "ChIJ38PIhpDF8RIRoF2DURzXw2Y" },
  },
  {
    id: "king-burger-ski",
    name: "King Burger Ski",
    area: "skikda",
    cuisines: ["burger"],
    address: "Villa 78, local 3, cité Frère Bouhadja",
    phone: "+213 563 20 36 09",
    google: { name: "King Burger Ski", placeId: "ChIJweJWw8bF8RIR7FgBfj6KlfY" },
  },
  {
    id: "tommy-burger",
    name: "Tommy Burger",
    area: "skikda",
    cuisines: ["burger"],
    address: "Allées du 20 Août 1955",
    phone: "+213 542 44 19 14",
    google: { name: "TOMMY BURGER", placeId: "ChIJJUAaNwDF8RIROMhIk5puiGk", rating: 5 },
  },
  {
    id: "parina-burger",
    name: "Parina Burger",
    area: "skikda",
    cuisines: ["burger"],
    phone: "+213 770 10 31 85",
    google: { name: "Parina Burger", placeId: "ChIJxUGRbZ3F8RIRqhlrW_hHdY8", rating: 5 },
  },
  {
    id: "smash-haus",
    name: "Smash Haus",
    area: "skikda",
    cuisines: [],
    light: true,
    phone: "+213 560 80 79 74",
    google: { name: "Smash haus", placeId: "ChIJne6Ka8_F8RIR0zAK-FJstS8", rating: 5 },
  },
  {
    id: "big-burger-new",
    name: "Big Burger New",
    area: "skikda",
    cuisines: ["burger"],
    phone: "+213 657 56 38 95",
    google: { name: "Big burger New [chapati Tunisien]", placeId: "ChIJ8wrwFinF8RIRLwKnTQ77FvY", rating: 4.5 },
  },
  {
    id: "l-austral-burger",
    name: "L’Austral Burger",
    area: "skikda",
    cuisines: ["burger"],
    phone: "+213 542 01 21 44",
    google: { name: "L’austral burger", placeId: "ChIJf0SfdwDF8RIRS-_Udfhi-aE", rating: 4.3 },
  },
  {
    id: "house-of-burgers",
    name: "House of Burgers",
    area: "skikda",
    cuisines: ["burger"],
    address: "Bâtiment Dameche",
    phone: "+213 697 25 64 64",
    google: { name: "House of Burgers Skikda", placeId: "ChIJmzTTWALF8RIRXSvQglwOxWs", rating: 4 },
  },
  {
    id: "westburger",
    name: "WestBurger",
    area: "skikda",
    cuisines: ["burger"],
    address: "Avenue Mostefa Ben Boulaïd",
    phone: "+213 658 53 91 66",
    google: { name: "WestBurger", placeId: "ChIJc5LgnCnF8RIRrE4XLjbQQiY", rating: 4 },
  },
  {
    id: "le-mixx",
    name: "Le MiXx",
    area: "skikda",
    cuisines: ["fastFood"],
    light: true,
    address: "4 avenue Bachir Boukadoum",
    phone: "+213 661 14 96 97",
    google: { name: "Le MiXx", placeId: "ChIJg8WNS7PF8RIRY1jK-FFdhSg", rating: 4.8 },
  },
  {
    id: "mister-food",
    name: "Mister Food",
    area: "skikda",
    cuisines: ["fastFood"],
    light: true,
    address: "Rue du 20 Août 55",
    phone: "+213 664 51 61 18",
    google: { name: "Mister Food", placeId: "ChIJC3Y7_mHF8RIR0gj7e5Hq6no", rating: 4.6 },
  },
  {
    id: "happy-food",
    name: "Happy Food",
    area: "skikda",
    cuisines: ["fastFood"],
    light: true,
    address: "Rue de Mariage",
    phone: "+213 655 57 65 00",
    google: { name: "Happy food skikda", placeId: "ChIJOW3UZXTF8RIRs1iBmsW3a5I" },
  },
  {
    id: "mama-louiza",
    name: "Mama Louiza",
    area: "stora",
    cuisines: ["fish"],
    google: { name: "Restaurant Mama Louiza", placeId: "ChIJe-ws4yHF8RIRGn3Ac2pGJ8U", rating: 3.4 },
  },
  {
    id: "pacifique",
    name: "Pacifique",
    area: "stora",
    cuisines: [],
    phone: "+213 770 98 98 39",
    google: { name: "Restaurant Pacifique", placeId: "ChIJvWGbTAnF8RIRygdOUE2cuqA", rating: 4 },
  },
  {
    id: "la-voute-romaine",
    name: "La Voûte Romaine",
    area: "stora",
    cuisines: [],
    phone: "+213 794 21 78 90",
    google: { name: "La Voute Romaine", placeId: "ChIJM6lrKx7F8RIRO5gpZosx0CI", rating: 4.8 },
  },
  {
    id: "oued-mdini",
    name: "Oued Mdini",
    area: "stora",
    cuisines: [],
    phone: "+213 781 23 35 93",
    google: { name: "Restaurant Oued Mdini - Ravin des Lions", placeId: "ChIJDbcRIyfF8RIRxVaMRwuJBLg", rating: 4.6 },
  },
  {
    id: "docks-meal",
    name: "Dock’s Meal",
    area: "stora",
    cuisines: [],
    phone: "+213 550 80 99 88",
    google: { name: "Dock's Meal", placeId: "ChIJZ-yX2fLF8RIR2PbwG-YiodM", rating: 4.5 },
  },
];

/** Opens the listing itself; Google falls back on the name if the id ever changes. */
export const googleMapsLink = ({ name, placeId }: GoogleListing): string =>
  `https://www.google.com/maps/search/?${new URLSearchParams({ api: "1", query: `${name}, Skikda`, query_place_id: placeId })}`;

export const restaurantsIn = (area: RestaurantArea): Restaurant[] => RESTAURANTS.filter((r) => r.area === area);

export const areaAnchor = (id: RestaurantArea): string => `restaurants-${id}`;
export const restaurantAnchor = (id: RestaurantId): string => `restaurant-${id}`;
