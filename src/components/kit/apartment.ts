import type { ApartmentProps } from "@/components/ApartmentCard";
import type { useLanguage } from "@/contexts/LanguageContext";
import { fill } from "@/components/home/format";

type Dict = ReturnType<typeof useLanguage>["t"];

/** The apartment's name in the page's language. */
export function nameOf(t: Dict, apartment: ApartmentProps): string {
  return t.apartmentNames[apartment.name as keyof typeof t.apartmentNames] || apartment.name;
}

/** "Appartement N°3": the label the photos and the messages use. */
export function labelOf(t: Dict, apartment: Pick<ApartmentProps, "id">): string {
  return fill(t.apartmentNumber.label, { id: apartment.id });
}

/** "N°3" alone, beside a name. */
export function numberOf(t: Dict, apartment: Pick<ApartmentProps, "id">): string {
  return fill(t.apartmentNumber.number, { id: apartment.id });
}

/** "F2 Double Classique N°4": three apartments share a name, so headings carry the number too. */
export function fullNameOf(t: Dict, apartment: ApartmentProps): string {
  return `${nameOf(t, apartment)} ${numberOf(t, apartment)}`;
}

/** The square variant generated for each apartment cover, without the logo of its corner. */
export function thumbOf(src: string): string {
  return src.replace(/\.avif$/, "-square-288w.avif");
}
