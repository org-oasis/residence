import type { Lang } from "./i18n";

/**
 * Article topics, localized. The generated data spells a topic in whichever
 * language its article was first written in ("famille" on an English page),
 * so every spelling is folded into one key before it is shown.
 */
type ClusterKey =
  | "amenities" | "booking" | "todo" | "family" | "excursions" | "transport" | "food"
  | "stay" | "safety" | "budget" | "when" | "beaches" | "rates" | "culture";

const SPELLINGS: Record<string, ClusterKey> = {
  "équipements": "amenities", amenities: "amenities", "التجهيزات": "amenities",
  "réservation": "booking", booking: "booking", "الحجز": "booking",
  "que faire": "todo", "things to do": "todo", "أنشطة": "todo",
  famille: "family",
  excursions: "excursions", "رحلات": "excursions",
  transports: "transport", transport: "transport", "النقل": "transport",
  gastronomie: "food",
  "où loger": "stay", "where to stay": "stay", "أين تقيم": "stay",
  "sécurité": "safety", "أمان": "safety",
  budget: "budget",
  "quand partir": "when",
  plages: "beaches",
  tarifs: "rates", pricing: "rates", rates: "rates", "الأسعار": "rates",
  culture: "culture",
};

const LABELS: Record<ClusterKey, Record<Lang, string>> = {
  amenities: { fr: "Équipements", en: "Amenities", ar: "التجهيزات" },
  booking: { fr: "Réservation", en: "Booking", ar: "الحجز" },
  todo: { fr: "Que faire", en: "Things to do", ar: "أنشطة" },
  family: { fr: "Famille", en: "Families", ar: "العائلة" },
  excursions: { fr: "Excursions", en: "Day trips", ar: "رحلات" },
  transport: { fr: "Transports", en: "Getting around", ar: "النقل" },
  food: { fr: "Gastronomie", en: "Food", ar: "المطبخ" },
  stay: { fr: "Où loger", en: "Where to stay", ar: "أين تقيم" },
  safety: { fr: "Sécurité", en: "Safety", ar: "أمان" },
  budget: { fr: "Budget", en: "Budget", ar: "الميزانية" },
  when: { fr: "Quand partir", en: "When to go", ar: "متى تسافر" },
  beaches: { fr: "Plages", en: "Beaches", ar: "الشواطئ" },
  rates: { fr: "Tarifs", en: "Rates", ar: "الأسعار" },
  culture: { fr: "Culture", en: "Culture", ar: "ثقافة" },
};

export function isKnownCluster(cluster: string): boolean {
  return Object.prototype.hasOwnProperty.call(SPELLINGS, cluster.trim().toLowerCase());
}

/** The topic in the page's language; an unknown spelling is shown as written. */
export function clusterLabel(cluster: string, lang: Lang): string {
  const key = SPELLINGS[cluster.trim().toLowerCase()];
  return key ? LABELS[key][lang] : cluster;
}
