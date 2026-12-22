import { fill, formatNumber } from "@/components/home/format";
import type { Lang } from "@/lib/locales";

/** The two templates a distance is written with: "{n} km" and "{n} m". */
export interface DistanceUnits {
  km: string;
  m: string;
}

/**
 * A distance in the reader's language, in metres under a kilometre: "600 m",
 * then "1,4 km" in French, "1.4 km" in English, "1.4 كم" in Arabic.
 */
export function formatKm(lang: Lang, km: number, units: DistanceUnits): string {
  if (km < 1) return fill(units.m, { n: formatNumber(lang, Math.round(km * 1000)) });
  return fill(units.km, { n: formatNumber(lang, km, { maximumFractionDigits: 1 }) });
}
