/**
 * Beaches around the residence, and how far each one is from its door. The
 * three a short walk away carry their walking distance: the owner's own
 * measure for Rusica Park (600 m) and Jeanne d'Arc (700 m), OpenStreetMap foot
 * routing for the Royal Tulip. Every other beach carries its road distance on
 * OpenStreetMap car routing (re-measured Dec 2026), rounded to 0.1 km under
 * 10 km and to the kilometre beyond. No position is published, only how far
 * each beach is. Road notes come from the owner, except the Cap de Fer one: a
 * road to that beach was built in 2026 (Le Courrier d'Algérie, 13 July 2026).
 * Names and labels live in the locale files under `beaches.items`.
 */
import type { PlacePhotoId } from "./place-photos";

/** Private beaches charge an entry fee; the public town beach is free; wild ones have nothing. */
export type BeachKind = "private" | "public" | "wild";
export type BeachSide = "east" | "west";

/** How the distance is counted: on foot for the beaches a walk away, by road for the rest. */
export type Travel = "foot" | "road";

/** What the last stretch of road is like; drives the drawn road profile. */
export type RoadKind =
  | "fee"
  | "paved"
  | "pavedThenWinding"
  | "veryWinding"
  | "unknown";

export type BeachExtra = "aquapark" | "pool" | "wreck" | "descent";

/** The little scene drawn on a card without a photograph. */
export type BeachGlyph = "parasol" | "pool" | "wreck" | "cape" | "rocks" | "river";

/** What marks a resort on the drawn coast: its slides, or its hotel. */
export type ResortGlyph = "slides" | "hotel";

export type BeachId =
  | "jeanne-darc"
  | "royal-tulip"
  | "rusica-park"
  | "belle-vue"
  | "la-piscine"
  | "oued-saboune"
  | "sophia"
  | "guerbaz-1"
  | "kef-fatma"
  | "cap-de-fer"
  | "oued-bibi"
  | "oued-el-hdjar"
  | "oued-tanji";

export interface Beach {
  id: BeachId;
  kind: BeachKind;
  side: BeachSide;
  /** Distance from the residence, in km, counted as `travel` says. */
  km: number;
  travel: Travel;
  road: RoadKind;
  extras: readonly BeachExtra[];
  glyph: BeachGlyph;
  /** The residence's own photograph of the place, when it has one. */
  photo?: string;
  /** Otherwise a free photograph of the place, shown with its credit. */
  placePhoto?: PlacePhotoId;
  /** A blog article about this beach, by slug. */
  guide?: string;
}

export const BEACHES: readonly Beach[] = [
  { id: "rusica-park", kind: "private", side: "west", km: 0.6, travel: "foot", road: "fee", extras: ["aquapark"], glyph: "parasol", photo: "/assets/COMMON/04.avif", guide: "rusica-park-filfila" },
  { id: "jeanne-darc", kind: "public", side: "west", km: 0.7, travel: "foot", road: "paved", extras: [], glyph: "parasol", photo: "/assets/COMMON/05.avif", guide: "plage-larbi-ben-mhidi" },
  { id: "royal-tulip", kind: "private", side: "east", km: 1, travel: "foot", road: "fee", extras: [], glyph: "parasol", photo: "/assets/COMMON/03.avif" },
  { id: "belle-vue", kind: "private", side: "east", km: 2.6, travel: "road", road: "fee", extras: [], glyph: "parasol" },
  { id: "la-piscine", kind: "private", side: "west", km: 4.9, travel: "road", road: "fee", extras: ["pool"], glyph: "pool" },
  { id: "oued-saboune", kind: "wild", side: "east", km: 15, travel: "road", road: "veryWinding", extras: ["descent"], glyph: "river", placePhoto: "oued-saboune" },
  { id: "sophia", kind: "wild", side: "east", km: 19, travel: "road", road: "veryWinding", extras: ["wreck"], glyph: "wreck", placePhoto: "sophia" },
  { id: "guerbaz-1", kind: "wild", side: "east", km: 21, travel: "road", road: "paved", extras: [], glyph: "rocks" },
  { id: "kef-fatma", kind: "wild", side: "east", km: 28, travel: "road", road: "unknown", extras: [], glyph: "rocks" },
  { id: "cap-de-fer", kind: "wild", side: "east", km: 59, travel: "road", road: "veryWinding", extras: [], glyph: "cape", placePhoto: "cap-de-fer" },
  { id: "oued-tanji", kind: "wild", side: "west", km: 44, travel: "road", road: "paved", extras: [], glyph: "river" },
  { id: "oued-bibi", kind: "wild", side: "west", km: 47, travel: "road", road: "paved", extras: [], glyph: "river", placePhoto: "oued-bibi" },
  { id: "oued-el-hdjar", kind: "wild", side: "west", km: 56, travel: "road", road: "pavedThenWinding", extras: [], glyph: "river" },
];

function beachById(id: BeachId): Beach {
  const beach = BEACHES.find((b) => b.id === id);
  if (!beach) throw new Error(`Unknown beach: ${id}`);
  return beach;
}

const jeanneDarc = beachById("jeanne-darc");
if (!jeanneDarc.guide || !jeanneDarc.photo) throw new Error("Jeanne d'Arc needs its guide and photo");

/** Jeanne d'Arc, the long public beach of Larbi Ben M'hidi, on foot from the door. */
export const NEXT_DOOR_BEACH = { ...jeanneDarc, guide: jeanneDarc.guide, photo: jeanneDarc.photo };

/** The farthest beach, for scaling distance meters. */
export const MAX_BEACH_KM = Math.max(...BEACHES.map((b) => b.km));

/** 0 to 1 on a log scale, so 600 m and 59 km both read on one meter. */
export function beachReach(km: number): number {
  return Math.log1p(km) / Math.log1p(MAX_BEACH_KM);
}

const byDistance = (a: Beach, b: Beach) => a.km - b.km;

export const beachesBy = (kind: BeachKind, side?: BeachSide): Beach[] =>
  [...BEACHES.filter((b) => b.kind === kind && (!side || b.side === side))].sort(byDistance);

/** The nearest beaches, for the apartment pages. */
export const nearestBeaches = (count = 3): Beach[] => [...BEACHES].sort(byDistance).slice(0, count);

export const beachAnchor = (id: BeachId): string => `plage-${id}`;

/* ---------- Resorts: the hotels and leisure parks on the same coast ---------- */

export type ResortId = "rusica-park" | "marina-dor";
export type ResortFeature = "hotel" | "aquapark" | "privateBeach";

export interface Resort {
  id: ResortId;
  side: BeachSide;
  /** Distance from the residence, in km: the same as its own beach. */
  km: number;
  travel: Travel;
  features: readonly ResortFeature[];
  /** Its private beach, listed with the other private beaches. */
  beach: BeachId;
  glyph: ResortGlyph;
  /** The residence's own photograph of the place. */
  photo: string;
  guide?: string;
}

/** A resort is as far as its own beach, counted the same way. */
function reachOf(id: BeachId): Pick<Beach, "km" | "travel"> {
  const { km, travel } = beachById(id);
  return { km, travel };
}

/**
 * The two resorts beside the residence, each behind its own private beach:
 * Rusica Park and Marina d'Or (the Royal Tulip), both with a hotel and a water
 * park.
 * They take their beach's distance, so the map and the cards never disagree.
 */
export const RESORTS: readonly Resort[] = [
  { id: "rusica-park", side: "west", ...reachOf("rusica-park"), features: ["hotel", "aquapark", "privateBeach"], beach: "rusica-park", glyph: "slides", photo: "/assets/COMMON/01.avif", guide: "rusica-park-filfila" },
  { id: "marina-dor", side: "east", ...reachOf("royal-tulip"), features: ["hotel", "aquapark", "privateBeach"], beach: "royal-tulip", glyph: "hotel", photo: "/assets/COMMON/03.avif", guide: "marina-dor-water-park-filfila" },
];

export const resortAnchor = (id: ResortId): string => `complexe-${id}`;
