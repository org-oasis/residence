import { useLanguage } from "@/contexts/LanguageContext";
import type { Lang } from "@/lib/locales";
import { restaurantsPageAr } from "@/locales/restaurants-page.ar";
import { restaurantsPageEn } from "@/locales/restaurants-page.en";
import { restaurantsPageFr } from "@/locales/restaurants-page.fr";

const PAGE = { fr: restaurantsPageFr, en: restaurantsPageEn, ar: restaurantsPageAr } as const satisfies Record<Lang, typeof restaurantsPageFr>;

/** The restaurants page's copy, kept out of the dictionary every page loads. */
export const restaurantCopy = (lang: Lang): typeof restaurantsPageFr => PAGE[lang];

export function useRestaurantCopy(): typeof restaurantsPageFr {
  const { language } = useLanguage();
  return PAGE[language];
}
