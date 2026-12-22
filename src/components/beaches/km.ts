import { fill, formatNumber } from "@/components/home/format";
import type { Lang } from "@/lib/locales";

/** A road distance in the reader's language: "1,4 km", "1.4 km", "1.4 كم". */
export function formatKm(lang: Lang, km: number, template: string): string {
  return fill(template, { n: formatNumber(lang, km, { maximumFractionDigits: 1 }) });
}
