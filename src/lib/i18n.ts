import { useParams } from "react-router";
import { en } from "@/locales/en";
import { fr } from "@/locales/fr";
import { ar } from "@/locales/ar";
import { LOCALES, type Lang } from "./locales";

export { LOCALES, type Lang };
export const DEFAULT_LANG: Lang = "fr";

const dicts = { fr, en, ar } as const;

export function isLang(value: unknown): value is Lang {
  return typeof value === "string" && (LOCALES as readonly string[]).includes(value);
}

export function dictFor(lang: Lang | string | undefined) {
  return isLang(lang) ? dicts[lang] : dicts[DEFAULT_LANG];
}

export function ogLocaleFor(lang: Lang): string {
  return { fr: "fr_FR", en: "en_US", ar: "ar_DZ" }[lang];
}

export function dirFor(lang: Lang): "rtl" | "ltr" {
  return lang === "ar" ? "rtl" : "ltr";
}

/**
 * Builds an in-app URL prefixed with the active language.
 * Always returns a trailing-slash URL to match the prerendered file layout
 * (`/<lang>/<path>/index.html`) and avoid the GitHub Pages 301 redirect that
 * appends the trailing slash on refresh.
 */
export function localizedHref(lang: Lang, path: string): string {
  const clean = path.startsWith("/") ? path : `/${path}`;
  const withSlash = clean === "/" ? "/" : clean.endsWith("/") ? clean : `${clean}/`;
  return withSlash === "/" ? `/${lang}/` : `/${lang}${withSlash}`;
}

export function useLang(): Lang {
  const { lang } = useParams<{ lang?: string }>();
  return isLang(lang) ? lang : DEFAULT_LANG;
}

export function useLocalizedHref() {
  const lang = useLang();
  return (path: string) => localizedHref(lang, path);
}

const LANGUAGE_KEY = "language";

/** The language this visitor last chose, null when none or when storage is closed to us. */
export function storedLanguage(): Lang | null {
  try {
    const stored = window.localStorage.getItem(LANGUAGE_KEY);
    return isLang(stored) ? stored : null;
  } catch {
    return null;
  }
}

/** Remembers an explicit choice, so the root address opens in it next time. */
export function rememberLanguage(lang: Lang): void {
  try {
    window.localStorage.setItem(LANGUAGE_KEY, lang);
  } catch {
    // Private mode or blocked storage: the choice lasts for this visit only.
  }
}
