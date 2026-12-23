import { searchTextOf } from "../infra/worker/search.js";
import { SITE_URL } from "../src/lib/site-url.ts";

const page = (path, title, description) => ({ path, lang: path.split("/")[1], title, description, search: searchTextOf({ title, description }) });
/** What agents.json holds, in small. The Worker keeps it for a while, so all its tests need the same one. */
export const site = {
  name: "Résidence Oasis",
  url: SITE_URL,
  contact: { phone: "+213 0", whatsapp: "https://wa.me/0", telegram: "https://t.me/x" },
  pricing: {
    currency: "DZD",
    dzdPerEur: 250,
    base: { studio: 4000, f3: 10000 },
    seasons: [{ from: "07-01", to: "09-01", rates: { studio: 10000, f3: 30000 } }],
    longStay: { minNights: 7, percentOff: 10 },
    extraGuest: { perNight: 1000, max: 2 },
  },
  apartments: [
    { slug: "f3-terrasse-7", number: 7, names: { fr: "F3 Terrasse", en: "F3 Terrace", ar: "شقة" }, type: "F3", tier: "f3", sizeM2: 132, beds: 6, floor: 3, guests: 8, features: ["Terrace"], airbnb: "https://example.test/7" },
    { slug: "studio-deluxe-1", number: 1, names: { fr: "Studio", en: "Studio", ar: "استوديو" }, type: "Studio", tier: "studio", sizeM2: 23, beds: 2, floor: 1, guests: 3, features: ["TV"], airbnb: "https://example.test/1" },
  ],
  pages: [
    page("/fr/attractions/", "Plages près de Filfila", "La plage Jeanne d'Arc à 700 m"),
    page("/fr/blog/ete/", "Un été à Skikda", "Que faire sur la plage"),
    page("/en/attractions/", "Beaches near Filfila", "Jeanne d'Arc beach, 700 m away"),
    page("/ar/attractions/", "شواطئ فلفلة", "شاطئ جان دارك"),
  ],
};
