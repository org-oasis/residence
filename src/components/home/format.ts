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

/** Reuse one formatter per language and precision across all cards on the page. */
function numberFormatter(options?: Intl.NumberFormatOptions) {
  const formats: Partial<Record<Lang, Intl.NumberFormat>> = {};
  return (lang: Lang, value: number) => {
    formats[lang] ??= new Intl.NumberFormat(NUMBER_LOCALE[lang], options);
    return formats[lang].format(value);
  };
}

export const formatNumber = numberFormatter();
export const formatRating = numberFormatter({ minimumFractionDigits: 1 });
export const formatDistance = numberFormatter({ maximumFractionDigits: 1 });

/** Whole euros as each language writes them. */
export function formatEuro(lang: Lang, value: number): string {
  const amount = formatNumber(lang, value);
  return lang === "en" ? `€${amount}` : `${amount}\u00a0€`;
}

/** Fills "{n}"-style placeholders in a copy string. */
export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match,
  );
}
