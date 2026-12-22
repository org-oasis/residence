import { useMemo } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { dictFor } from "@/lib/i18n";
import type { Lang } from "@/lib/locales";
import { beachesPageAr } from "@/locales/beaches-page.ar";
import { beachesPageEn } from "@/locales/beaches-page.en";
import { beachesPageFr } from "@/locales/beaches-page.fr";

/**
 * The beach guide's page copy lives in its route chunk, not in the
 * dictionary every page loads; the names and the distance unit stay shared.
 */
const PAGE = { fr: beachesPageFr, en: beachesPageEn, ar: beachesPageAr } as const satisfies Record<Lang, typeof beachesPageFr>;

export type BeachCopy = ReturnType<typeof dictFor>["beaches"] & typeof beachesPageFr;

export function beachCopy(lang: Lang): BeachCopy {
  return { ...dictFor(lang).beaches, ...PAGE[lang] };
}

export function useBeachCopy(): BeachCopy {
  const { language } = useLanguage();
  return useMemo(() => beachCopy(language), [language]);
}
