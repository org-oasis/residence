import type { ApartmentProps } from "@/components/ApartmentCard";
import type { useLanguage } from "@/contexts/LanguageContext";

type Dict = ReturnType<typeof useLanguage>["t"];

/** The apartment's name in the page's language. */
export function nameOf(t: Dict, apartment: ApartmentProps): string {
  return t.apartmentNames[apartment.name as keyof typeof t.apartmentNames] || apartment.name;
}

/** The centered square variant generated for each apartment cover. */
export function thumbOf(src: string): string {
  return src.replace(/\.avif$/, "-square-288w.avif");
}
