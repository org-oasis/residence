import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { contactInfo, googleReviews, siteConfig, testimonials } from "../src/data/appData.ts";
import { dictFor, LOCALES, type Lang } from "../src/lib/i18n.ts";
import { beachCopy } from "../src/components/beaches/useBeachCopy.ts";
import { placePhotoCopy } from "../src/components/kit/placePhotoCopy.ts";
import { restaurantCopy } from "../src/components/restaurants/useRestaurantCopy.ts";
import { HOME_FAQ } from "../src/routes/root-redirect-faq.ts";

/** Every string of a dictionary, with the path that leads to it. */
function strings(value: unknown, path: string): Array<[string, string]> {
  if (typeof value === "string") return [[path, value]];
  if (value === null || typeof value !== "object") return [];
  return Object.entries(value).flatMap(([key, child]) => strings(child, `${path}.${key}`));
}

const rootPage = readFileSync(join(import.meta.dir, "../src/routes/root-redirect.tsx"), "utf8").replace(/\s+/g, " ");

/** llms.txt is written from this script, and assistants quote it. */
const llms = readFileSync(join(import.meta.dir, "../scripts/generate-llms.mjs"), "utf8");

const TEXTS: Array<[string, string]> = [
  ...LOCALES.flatMap((lang) => strings(dictFor(lang), lang)),
  // The words some pages load for themselves.
  ...LOCALES.flatMap((lang) => [beachCopy(lang), placePhotoCopy(lang), restaurantCopy(lang)].flatMap((copy) => strings(copy, `${lang}.page`))),
  ...strings(contactInfo, "contactInfo"),
  ...strings(siteConfig, "siteConfig"),
  ...strings(HOME_FAQ, "rootFaq"),
  ["rootPage", rootPage],
  ["llms", llms],
];

const matches = (pattern: RegExp) => TEXTS.filter(([, text]) => pattern.test(text)).map(([path]) => path);

describe("the site makes no claim that the owner did not confirm", () => {
  const CLAIMS: Array<[string, RegExp, string]> = [
    ["the residence is 600 m from the beach, not on it", /en bord de mer|bord de mer (?:à )?filfila|beachfront|by the sea\b|seaside|على البحر|على شاطئ البحر/iu, "Appartements meublés en bord de mer"],
    ["there is no reception desk", /24\s?h?\/(?:24|7)|^24h$|heures de réception|reception hours|ساعات الاستقبال/iu, "Réception 24h/24"],
    ["no transfer is offered", /transferts?\b|transfers\b|النقل\./iu, "FAQ check-in, parking, transferts"],
    ["nobody dated the air conditioning or the building", /climatisation neuve|new air conditioning|تكييف جديد|résidence récente|recent, |إقامة حديثة/iu, "Climatisation neuve"],
    ["cleanliness and style are for guests to judge", /impeccable|spotless|immaculate|parfaitement propre|premium|نظيفة للغاية|مثالية النظافة|vacances de rêve|dream vacations|inoubliable|unforgettable|captivant|captivating|عطلات الأحلام/iu, "parfaitement propre"],
    ["nobody has measured the water or the view", /cristallin|crystal clear|imprenable|stunning|المياه الصافية|إطلالة رائعة/iu, "eaux cristallines"],
    ["safety is not a promise", /calme et sûr|quiet, secure|هادئ وآمن|aucun souci signalé|no issue has been reported|لم تُسجَّل/iu, "Un quartier calme et sûr"],
    ["guests also book on Airbnb", /aucune plateforme|no platform|لا منصّة/iu, "Aucune plateforme entre nous"],
    ["no fish restaurant is confirmed", /tables de poisson|seafood tables|fish restaurants|مطاعم السمك/iu, "les tables de poisson"],
    ["the calendar follows Airbnb with a delay", /temps réel|real[- ]time|الوقت الحقيقي/iu, "Disponibilités en temps réel"],
    ["no reply time is confirmed", /moins d'une heure|confirmées sous 24 h|within an hour|confirmed within 24|في غضون ساعة|تأكيد التوفر خلال/iu, "Réponse en moins d'une heure"],
  ];

  test.each(CLAIMS)("%s", (_fact, pattern, example) => {
    expect(example).toMatch(pattern);
    expect(matches(pattern)).toEqual([]);
  });

  test("Constantine is 90 km away; only its airport is 100 km away", () => {
    const wrong = /100 km (?:de|from) Constantine|100 كم (?:عن|من) قسنطينة/u;
    expect(matches(wrong)).toEqual([]);
  });
});

describe("texts that help a guest", () => {
  const BLANKS: Record<Lang, string[]> = {
    fr: ["Arrivée :", "Départ :", "Nombre de personnes :"],
    en: ["Arrival:", "Departure:", "Number of people:"],
    ar: ["تاريخ الوصول:", "تاريخ المغادرة:", "عدد الأشخاص:"],
  };

  test.each([...LOCALES])("%s: the first heading of the home page names the town and the wilaya", (lang) => {
    const heading = dictFor(lang).landing.hero.titleLines.join(" ");
    expect(heading).toMatch(/Filfila|فلفلة/u);
    expect(heading).toMatch(/Skikda|سكيكدة/u);
  });

  test.each([...LOCALES])("%s: the message asks for the three things a price needs", (lang) => {
    const { arrival, departure, guests } = dictFor(lang).contact.message;
    expect([arrival, departure, guests]).toEqual(BLANKS[lang]);
  });

  test("the seven apartments have seven descriptions", () => {
    for (const lang of LOCALES) {
      const { apartmentDescriptions, apartmentDescriptionsShort } = dictFor(lang);
      expect(new Set(Object.values(apartmentDescriptionsShort)).size).toBe(7);
      expect(new Set(Object.values(apartmentDescriptions).map((entry) => entry.description)).size).toBeGreaterThanOrEqual(6);
    }
  });

  test.each([...LOCALES])("%s: the description leaves the floor to the line above it", (lang) => {
    for (const { description } of Object.values(dictFor(lang).apartmentDescriptions)) {
      expect(description).not.toMatch(/étage|floor|الطابق/u);
    }
  });

  test.each([...LOCALES])("%s: the road and the deposit from abroad are answered before the journey", (lang) => {
    const { road, abroad } = dictFor(lang).contact.questions;
    expect(road.answer).toMatch(/200.*300/u);
    expect(abroad.question).toMatch(/étranger|abroad|الخارج/u);
    expect(abroad.answer).toContain("CCP");
    expect(abroad.answer).toContain("Airbnb");
  });

  test("the map point is the pin of the residence, not the centre of a map", () => {
    expect(contactInfo.geo).toEqual({ latitude: 36.8943125, longitude: 7.0256875 });
  });

  test("humans.txt gives the same Facebook page as the site", () => {
    const humans = readFileSync(join(import.meta.dir, "../public/humans.txt"), "utf8");
    expect(humans).toContain(contactInfo.social.facebook);
    expect(humans).not.toContain("profile.php");
  });

  test("the rating is the one Google shows, and a guest's town is spelt right", () => {
    expect(googleReviews.rating).toBe(4.7);
    expect(testimonials.map((guest) => guest.location)).not.toContain("Monaco, France");
  });
});
