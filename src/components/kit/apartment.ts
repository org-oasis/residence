import type { ApartmentProps } from "@/components/ApartmentCard";
import type { useLanguage } from "@/contexts/LanguageContext";
import { currentSeasonKey, rateDzd, tierForType } from "@/data/pricing";

type Dict = ReturnType<typeof useLanguage>["t"];

/** The apartment's name in the page's language. */
export function nameOf(t: Dict, apartment: ApartmentProps): string {
  return t.apartmentNames[apartment.name as keyof typeof t.apartmentNames] || apartment.name;
}

/**
 * Tonight's rate in DA. Prerendered pages carry the rate of their build day;
 * hydration corrects it client-side on the days a season changes.
 */
export function nightlyDzd(apartment: ApartmentProps): number {
  return rateDzd(tierForType(apartment.type), currentSeasonKey());
}

/** The 480 px variant every photograph ships with, for thumbnails. */
export function thumbOf(src: string): string {
  return src.replace(/\.avif$/, "-480w.avif");
}
