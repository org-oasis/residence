import { useLanguage } from "@/contexts/LanguageContext";
import type { Lang } from "@/lib/locales";
import { placePhotosAr } from "@/locales/place-photos.ar";
import { placePhotosEn } from "@/locales/place-photos.en";
import { placePhotosFr } from "@/locales/place-photos.fr";

const COPY = { fr: placePhotosFr, en: placePhotosEn, ar: placePhotosAr } as const satisfies Record<Lang, typeof placePhotosFr>;

/** The words of the free photographs: loaded only with the pages that show them. */
export const placePhotoCopy = (lang: Lang): typeof placePhotosFr => COPY[lang];

export function usePlacePhotoCopy(): typeof placePhotosFr {
  const { language } = useLanguage();
  return COPY[language];
}
