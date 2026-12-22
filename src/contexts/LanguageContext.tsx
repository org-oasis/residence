import { dictFor, useLang, type Lang } from "@/lib/i18n";
import type { en } from "@/locales/en";

type Translations = typeof en;

export interface LanguageContextValue {
  language: Lang;
  t: Translations;
}

/**
 * Language hook — URL-driven (no provider needed).
 * Reads language from the current pathname via `useLang()` and exposes the
 * matching dictionary. Switching language is a link (LanguageSelector).
 */
export function useLanguage(): LanguageContextValue {
  const language = useLang();
  return { language, t: dictFor(language) as Translations };
}
