import type { PlacePhotoId } from "./place-photos";

/**
 * Places to see beyond the beaches. Every fact in their texts was read in a
 * public source in December 2026: the Ministry of Culture's inventory and the
 * OGEBC announcement for the monuments, the national maritime signalling
 * office for the lighthouses, the national tourist office for Stora and Collo,
 * the Key Biodiversity Areas record for the wetland. Distances come from the
 * table in WRITING.md; a place that is not in it carries none.
 */
export type SightId =
  | "theatre-romain"
  | "centre-ville"
  | "stora"
  | "la-carriere"
  | "srigina"
  | "guerbes"
  | "phare-cap-de-fer"
  | "collo";

export type SightKind = "heritage" | "town" | "harbour" | "walk" | "island" | "nature" | "lighthouse";

export interface Sight {
  id: SightId;
  kind: SightKind;
  photo: PlacePhotoId;
  /** Road distance from the residence, in km. */
  km?: number;
  /** A blog article about this place, by slug. */
  guide?: string;
}

/** Skikda first, then its coast, then the day trip. */
export const SIGHTS: readonly Sight[] = [
  { id: "theatre-romain", kind: "heritage", photo: "roman-theatre", km: 20, guide: "sites-archeologiques-skikda" },
  { id: "centre-ville", kind: "town", photo: "regional-theatre", km: 20, guide: "patrimoine-skikda" },
  { id: "stora", kind: "harbour", photo: "stora-harbour", km: 22, guide: "corniche-stora-skikda" },
  { id: "la-carriere", kind: "walk", photo: "la-carriere", guide: "randonnee-stora-carriere" },
  { id: "srigina", kind: "island", photo: "srigina", guide: "excursion-bateau-skikda" },
  { id: "guerbes", kind: "nature", photo: "guerbes", km: 23, guide: "reserve-guerbes-senhadja" },
  { id: "phare-cap-de-fer", kind: "lighthouse", photo: "cap-de-fer-lighthouse" },
  { id: "collo", kind: "harbour", photo: "collo", km: 85, guide: "visiter-collo-depuis-skikda" },
];

export const sightAnchor = (id: SightId): string => `lieu-${id}`;
