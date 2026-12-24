import type { BlogArticle } from "@/lib/blog-data.generated";
import type { TierKey } from "./pricing";

/**
 * What a guide card shows, and nothing more: the loader serializes every field
 * into the prerendered page, whose first round trip has no bytes to spare.
 */
export type GuideCard = Pick<BlogArticle, "slug" | "title" | "heroImage" | "readingMinutes" | "cluster">;

/**
 * Blog guides surfaced outside the blog. Every slug exists in fr, en and ar
 * (tests/guides.test.ts). The home page answers the questions a first visit
 * raises; each apartment type points at the guides its guests read most.
 */
export const HOME_GUIDES = [
  "plage-larbi-ben-mhidi",
  "meilleurs-restaurants-skikda",
  "quel-aeroport-pour-skikda",
  "activites-enfants-skikda",
] as const;

/** The beach page's reading: the finest beaches, the water park, lifeguards, the quiet hours. */
export const BEACH_GUIDES = [
  "plus-belles-plages-skikda",
  "rusica-park-filfila",
  "plages-surveillees-skikda",
  "eviter-foule-plages-filfila",
] as const;

/** The restaurants page's reading: how to choose, what it costs, fresh fish, halal food. */
export const RESTAURANT_GUIDES = [
  "meilleurs-restaurants-skikda",
  "prix-restaurant-skikda",
  "poisson-frais-stora",
  "restaurants-halal-skikda",
] as const;

export const TIER_GUIDES: Record<TierKey, readonly string[]> = {
  studio: ["appartement-solo-skikda", "budget-couple-skikda", "se-deplacer-skikda-sans-voiture"],
  f2: ["appartement-skikda-famille-4-personnes", "f2-classique-ou-jacuzzi-skikda", "plages-enfants-skikda"],
  f2jacuzzi: ["appartement-jacuzzi-skikda", "coucher-soleil-skikda", "f2-classique-ou-jacuzzi-skikda"],
  f3: ["f3-terrasse-privative-skikda", "louer-plusieurs-appartements-groupe-skikda", "sejour-entre-amis-skikda"],
};
