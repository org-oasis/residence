import type { Lang } from "@/lib/i18n";

/**
 * Number locale per page language. Arabic keeps Latin digits, as prices are
 * written in Algeria, and so the price ticker can roll every digit.
 */
export const NUMBER_LOCALE: Record<Lang, string> = {
  fr: "fr-FR",
  en: "en-GB",
  ar: "ar-DZ-u-nu-latn",
};

/** How the dinar is written on each page. */
export const DZD_UNIT: Record<Lang, string> = { fr: "DA", en: "DA", ar: "دج" };

export function formatNumber(lang: Lang, value: number, options?: Intl.NumberFormatOptions): string {
  return new Intl.NumberFormat(NUMBER_LOCALE[lang], options).format(value);
}

/** Fills "{n}"-style placeholders in a copy string. */
export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match,
  );
}
