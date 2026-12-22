/**
 * Beaches around the residence. Distances are by road from the residence,
 * measured once on OpenStreetMap routing (Dec 2026) and rounded; no position
 * is published, only how far each beach is. Road notes come from the owner.
 * Names and labels live in the locale files under `beaches.items`.
 */

export type BeachKind = "private" | "wild";
export type BeachSide = "east" | "west";

/** What the last stretch of road is like; drives the drawn road profile. */
export type RoadKind =
  | "fee"
  | "paved"
  | "pavedThenWinding"
  | "veryWinding"
  | "pavedThenVeryWindingWalk"
  | "unknown";

export type BeachExtra = "aquapark" | "pool" | "wreck" | "fourByFour" | "descent";

/** The little scene drawn on a card without a photograph. */
export type BeachGlyph = "parasol" | "pool" | "wreck" | "cape" | "rocks" | "river";

/** The scene drawn on a resort's card: its slides, or its hotel on the shore. */
export type ResortGlyph = "slides" | "hotel";

/** Every scene a card can draw. */
export type SceneGlyph = BeachGlyph | ResortGlyph;

export type BeachId =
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
  /** Road distance from the residence, in km. */
  km: number;
  road: RoadKind;
  extras: readonly BeachExtra[];
  glyph: BeachGlyph;
  /** A real photograph of the place, when the site has one. */
  photo?: string;
  /** A blog article about this beach, by slug. */
  guide?: string;
}

export const BEACHES: readonly Beach[] = [
  { id: "rusica-park", kind: "private", side: "west", km: 1.4, road: "fee", extras: ["aquapark"], glyph: "parasol", photo: "/assets/COMMON/03.avif", guide: "rusica-park-filfila" },
  { id: "belle-vue", kind: "private", side: "east", km: 2.6, road: "fee", extras: [], glyph: "parasol" },
  { id: "royal-tulip", kind: "private", side: "east", km: 2.8, road: "fee", extras: [], glyph: "parasol" },
  { id: "la-piscine", kind: "private", side: "west", km: 4.9, road: "fee", extras: ["pool"], glyph: "pool" },
  { id: "oued-saboune", kind: "wild", side: "east", km: 15, road: "veryWinding", extras: ["descent"], glyph: "river" },
  { id: "sophia", kind: "wild", side: "east", km: 19, road: "veryWinding", extras: ["wreck"], glyph: "wreck" },
  { id: "guerbaz-1", kind: "wild", side: "east", km: 21, road: "paved", extras: [], glyph: "rocks" },
  { id: "kef-fatma", kind: "wild", side: "east", km: 28, road: "unknown", extras: [], glyph: "rocks" },
  { id: "cap-de-fer", kind: "wild", side: "east", km: 60, road: "pavedThenVeryWindingWalk", extras: ["fourByFour"], glyph: "cape" },
  { id: "oued-tanji", kind: "wild", side: "west", km: 45, road: "paved", extras: [], glyph: "river" },
  { id: "oued-bibi", kind: "wild", side: "west", km: 48, road: "paved", extras: [], glyph: "river" },
  { id: "oued-el-hdjar", kind: "wild", side: "west", km: 56, road: "pavedThenWinding", extras: [], glyph: "river" },
];

/** The town beach, on foot from the door: the zero point of every distance. */
export const NEXT_DOOR_BEACH = { km: 0.7, guide: "plage-larbi-ben-mhidi", photo: "/assets/COMMON/05.avif" } as const;

/** The farthest beach, for scaling distance meters. */
export const MAX_BEACH_KM = Math.max(...BEACHES.map((b) => b.km));

/** 0 to 1 on a log scale, so 1.4 km and 60 km both read on one meter. */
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
  /** Road distance from the residence, in km: the same as its own beach. */
  km: number;
  features: readonly ResortFeature[];
  /** Its private beach, listed with the other private beaches. */
  beach: BeachId;
  glyph: ResortGlyph;
  guide?: string;
}

function kmOf(id: BeachId): number {
  const beach = BEACHES.find((b) => b.id === id);
  if (!beach) throw new Error(`Unknown beach: ${id}`);
  return beach.km;
}

/**
 * The two resorts beside the residence, each behind its own private beach:
 * Rusica Park (hotel and water park) and Marina d'Or (the Royal Tulip hotel).
 * They take their beach's distance, so the map and the cards never disagree.
 */
export const RESORTS: readonly Resort[] = [
  { id: "rusica-park", side: "west", km: kmOf("rusica-park"), features: ["hotel", "aquapark", "privateBeach"], beach: "rusica-park", glyph: "slides", guide: "rusica-park-filfila" },
  { id: "marina-dor", side: "east", km: kmOf("royal-tulip"), features: ["hotel", "privateBeach"], beach: "royal-tulip", glyph: "hotel" },
];

export const resortAnchor = (id: ResortId): string => `complexe-${id}`;
