import { describe, expect, test } from "bun:test";

import { offenders } from "./helpers/blog-corpus.mjs";

const PRICE_TOKEN = /\{\{[A-Z0-9_]+\}\}/g;

describe("no price is typed by hand", () => {
  // A typed amount stays wrong when src/data/pricing.ts changes, and nobody
  // checks the prices of other businesses.
  const AMOUNT = /€\s?\d|(?<![A-Z\d])\d[\d\s.,]*\s?(?:€|(?:euros?|DA|DZD)\b|دج|دينار|يورو)/u;
  const typed = (s) => AMOUNT.test(s.replace(PRICE_TOKEN, "token"));

  test("the pattern catches an amount, and lets a token through", () => {
    for (const s of ["entre 700 et 1 100 €", "€49 / 13,000 DA", "13,000 دج"]) expect(typed(s)).toBe(true);
    expect(typed("dès {{TIER_F2_EUR}} € / {{TIER_F2_DZD}} DA la nuit, 7 nuits")).toBe(false);
  });

  test("no article contains one", () => {
    expect(offenders(typed)).toEqual([]);
  });
});

describe("the lowest price of the year is never given as the summer price", () => {
  const SUMMER = { fr: /haute saison|juillet|août|estival/iu, en: /high[- ]season|peak|July|August/u, ar: /جويلية|يوليو|أوت|أغسطس|ذروة|الموسم العالي/u };
  // Words that show that the sentence speaks of the rest of the year.
  const LOWEST = {
    fr: /\bhors\b|en dehors|de base|octobre|\{\{SUMMER_/iu,
    en: /outside|off[- ]|\bbase\b|rest of the year|October|\{\{SUMMER_/iu,
    ar: /خارج|الأساسي|أكتوبر|بقية السنة|\{\{SUMMER_/u,
  };
  const wrong = (s, lang) => s.includes("{{TIER_") && SUMMER[lang].test(s) && !LOWEST[lang].test(s);

  test("the patterns catch the claim they are for", () => {
    expect(wrong("Le tarif en haute saison est de {{TIER_F3_EUR}} €.", "fr")).toBe(true);
    expect(wrong("Hors haute saison, dès {{TIER_F3_EUR}} €.", "fr")).toBe(false);
    expect(wrong("July - August (high season) €{{TIER_F3_EUR}}", "en")).toBe(true);
    expect(wrong("ذروة الموسم {{TIER_F3_EUR}} €", "ar")).toBe(true);
  });

  test("no article does it", () => {
    expect(offenders(wrong)).toEqual([]);
  });
});

describe("booking direct is never sold as cheaper than a platform", () => {
  // Nobody compared the totals, and a platform may forbid the comparison.
  const FEE_PCT = /15\s?%?\s?(?:à|to|et|and|إلى|-|–|و)\s?20\s?[%٪]/u;
  const CHEAPER = {
    fr: /(?:commission|frais de (?:service|plateforme))[^.]{0,60}(?:évit|économi)|(?:évit|économi)[^.]{0,60}(?:commission|frais de (?:service|plateforme|commission))|réserv[^.]{0,20}direct[^.]{0,40}moins ch[eè]r|(?:sans|aucune|aucun) [^.]{0,25}commission/iu,
    en: /(?:avoid|sav)[^.]{0,60}(?:commission|platform fee|service fee)|direct booking[^.]{0,40}cheaper|(?:no|without)[^.]{0,30}commission/iu,
    ar: /(?:يتفادى|يتجنب|لتجنب|لتفادي|تجنب|بتفادي|يوفر|يُزيل)[^.]{0,40}(?:عمول|رسوم (?:ال)?(?:خدمة|منص))|المباشر[^.]{0,20}أرخص|(?:دون|بدون|لا|غياب)[^.]{0,20}عمولة/u,
  };
  const sells = (s, lang) => FEE_PCT.test(s) || CHEAPER[lang].test(s);

  test("the patterns catch the claims they are for", () => {
    expect(sells("La réservation directe évite la commission des plateformes.", "fr")).toBe(true);
    expect(sells("Direct booking is often cheaper.", "en")).toBe(true);
    expect(sells("الحجز المباشر يتفادى عمولة المنصات.", "ar")).toBe(true);
    expect(sells("Vous parlez directement au propriétaire.", "fr")).toBe(false);
  });

  test("no article does it", () => {
    expect(offenders(sells)).toEqual([]);
  });
});

describe("nobody sits at a reception desk around the clock", () => {
  // Guests reach the owner by phone, WhatsApp or Telegram. Hotels may have a desk.
  const DESK = {
    fr: /réception[^.|]{0,40}(?:24\s?h|en continu|jour et nuit)|24\s?h(?:\/24| sur 24)[^.|]{0,40}réception/iu,
    en: /(?:reception|front desk)[^.|]{0,40}(?:24|round the clock|around the clock)|(?:24[-/ ]?(?:hour|h|7)|round-the-clock)[^.|]{0,30}(?:reception|front desk)/iu,
    ar: /(?:الاستقبال|استقبال)[^.|]{0,40}(?:24|على مدار الساعة|طوال اليوم)/u,
  };
  const HOTEL = /hôtel|hotel|فندق|الفنادق/iu;
  /** "La résidence n'a pas de réception jour et nuit" is the honest answer. */
  const DENIED = {
    fr: /(?:pas de|sans|aucune) réception/iu,
    en: /\b(?:no|not have a|without a) (?:24[-/ ]?(?:hour|h|7) )?(?:reception|front desk)/iu,
    ar: /(?:لا يوجد|لا توجد|دون|بدون|بلا|ليس (?:هناك|لدينا)) (?:مكتب )?(?:ال)?استقبال/u,
  };
  const promises = (s, lang) => DESK[lang].test(s) && !DENIED[lang].test(s) && !HOTEL.test(s);

  test("the patterns catch the claim they are for", () => {
    expect(promises("La réception de la résidence fonctionne 24h/24", "fr")).toBe(true);
    expect(promises("the residence has a 24/7 reception", "en")).toBe(true);
    expect(promises("الاستقبال متاح على مدار الساعة", "ar")).toBe(true);
  });

  test("they let the honest answer through", () => {
    expect(promises("La résidence n'a pas de réception ni d'équipe sur place jour et nuit.", "fr")).toBe(false);
    expect(promises("There is no reception desk around the clock.", "en")).toBe(false);
    expect(promises("لا يوجد استقبال على مدار الساعة.", "ar")).toBe(false);
  });

  test("no article promises one", () => {
    expect(offenders(promises)).toEqual([]);
  });
});

describe("the residence is 700 m from the beach, not on it", () => {
  const SEAFRONT = {
    fr: /(?:nos appartements|la résidence oasis|appartements? de la résidence)[^.|]{0,20} (?:en|de) (?:bord de mer|front de mer)/iu,
    en: /\bour (?:beachfront|seafront|seaside)|(?:Oasis Residence|Résidence Oasis)[^.|]{0,20} (?:beachfront|seafront)/iu,
    ar: /شققنا (?:على البحر|البحرية|الشاطئية)/u,
  };

  test("no article puts it on the seafront", () => {
    expect(offenders((s, lang) => SEAFRONT[lang].test(s))).toEqual([]);
  });
});

describe("facts that articles got wrong", () => {
  const WRONG = [
    ["132 m² is the whole F3, not its terrace", /(?:terrasse|terrace)(?: privative| privée)? (?:de|of|fait|mesure|offre|couvre|covers|spans|is) 132|132[\s-]?(?:m²|sqm|square metres?)[ -](?:private )?terrace|تراس[^.|،]{0,12} (?:مساحته|بمساحة) 132/iu],
    ["Chetaïbi is 53 km away", /(?:Chetaïbi|Chetaibi|شطايبي|الشطايبي)[^.|]{0,60}\b55 ?(?:km|كم|كلم)|\b55 ?(?:km|كم|كلم)[^.|]{0,60}(?:Chetaïbi|Chetaibi|شطايبي)/iu],
    ["pets are not accepted", /politique (?:animaux )?peut varier|pet policy (?:can|may) vary|تختلف سياسة (?:الحيوانات|قبول)/iu],
    ["nobody measured how full the residences are", /9[05] ?%/u],
  ];

  test.each(WRONG)("%s", (_fact, pattern) => {
    expect(offenders((s) => pattern.test(s))).toEqual([]);
  });
});
