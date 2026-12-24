import { describe, expect, test } from "bun:test";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { allApartments } from "../src/data/appData.ts";
import { WEEKLY_DISCOUNT_PCT } from "../src/data/pricing.ts";
import { ARTICLES, BLOG_DIR, sentences } from "./helpers/blog-corpus.mjs";

/** Fold accents so "aéroport" and "aeroport" are the same needle. */
const fold = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

describe("blog corpus", () => {
  test("every article folder ships fr/en/ar and is non-empty", () => {
    expect(ARTICLES.length).toBeGreaterThan(0);
    const byLang = ARTICLES.reduce((acc, a) => {
      const lang = a.id.split("/")[1].replace(".md", "");
      acc[lang] = (acc[lang] ?? 0) + 1;
      return acc;
    }, {});
    expect(byLang.fr).toBe(byLang.en);
    expect(byLang.fr).toBe(byLang.ar);
  });
});

describe("no article ends with a leftover tag", () => {
  test("no closing tag from the writing tool is left in the text", () => {
    expect(ARTICLES.filter(({ text }) => /<\/?(?:content|invoke|parameter)\b/u.test(text)).map(({ id }) => id)).toEqual([]);
  });
});

describe("a reception needs the owner's prior agreement", () => {
  const EVENTS = /^(?:fete-(?:mariage|fiancailles|anniversaire)|aqiqa-septieme-jour|anniversaire-mariage)-residence-oasis\//u;
  const AGREEMENT = { fr: /accord (?:préalable )?du propriétaire/u, en: /owner['’]s (?:prior )?agreement/u, ar: /موافقة (?:مسبقة من )?المالك/u };
  const langOf = (id) => id.split("/")[1].replace(".md", "");

  test("every event article gives the condition in its FAQ and in its text", () => {
    const events = ARTICLES.filter(({ id }) => EVENTS.test(id));
    expect(events.length).toBeGreaterThanOrEqual(12);
    const silent = events.filter(({ id, text }) => {
      // `text` is the frontmatter as one line of JSON, then the body.
      const end = text.indexOf("\n");
      return ![text.slice(0, end), text.slice(end)].every((part) => AGREEMENT[langOf(id)].test(part));
    });
    expect(silent.map(({ id }) => id)).toEqual([]);
  });
});

describe("the supervised season ends in September", () => {
  const OFFICIAL = [
    /offici[^.!?\n]{0,80}juin à novembre|juin à novembre[^.!?\n]{0,60}offici/iu,
    /official[^.!?\n]{0,80}June (?:to|through|until) November|June (?:to|through|until) November[^.!?\n]{0,60}official/iu,
    /رسمي[^.!؟\n]{0,80}(?:يونيو|جوان) (?:إلى|حتى) نوفمبر|(?:يونيو|جوان) (?:إلى|حتى) نوفمبر[^.!؟\n]{0,60}رسمي/u,
  ];
  const claimsIt = (text) => OFFICIAL.some((re) => re.test(text.replace(/<[^>]+>/g, "")));

  test("the patterns catch the claim they are for", () => {
    expect(claimsIt("La saison de baignade s'étend officiellement de juin à novembre.")).toBe(true);
    expect(claimsIt("The swimming season officially runs from June to November.")).toBe(true);
    expect(claimsIt("L'eau reste agréable de juin à novembre.")).toBe(false);
  });

  test("no article calls June to November the official season", () => {
    expect(ARTICLES.filter(({ text }) => claimsIt(text)).map(({ id }) => id)).toEqual([]);
  });
});

describe("no phantom Skikda airport", () => {
  // Skikda has no commercial airport: travellers fly into Constantine or Annaba.
  // Claiming one in the prose sends guests to a runway that does not serve them.
  const NEEDLES = ["aeroport de skikda", "skikda airport", "مطار سكيكدة"];

  test("no article claims a Skikda airport outside frontmatter keywords", () => {
    const offenders = [];
    for (const article of ARTICLES) {
      const haystack = fold(article.text);
      for (const needle of NEEDLES) {
        if (haystack.includes(fold(needle))) offenders.push(`${article.id}: "${needle}"`);
      }
    }
    expect(offenders).toEqual([]);
  });
});

describe("long-stay discount stays at the advertised rate", () => {
  // A percentage quoted next to a discount word, in any of the three languages.
  const FORWARD =
    /(?:remises?|reductions?|discounts?|خصم|تخفيض(?:ة|ات)?)[^.!?<>\n]{0,60}?(\d{1,2})\s?%/giu;
  const BACKWARD =
    /(\d{1,2})\s?%[^.!?<>\n]{0,40}?(?:remises?|reductions?|discounts?|خصم|تخفيض(?:ة|ات)?)/giu;

  const quotedDiscounts = (text) => {
    const folded = fold(text);
    const found = [];
    for (const re of [FORWARD, BACKWARD]) {
      re.lastIndex = 0;
      for (const match of folded.matchAll(re)) found.push(Number(match[1]));
    }
    return found;
  };

  test("the regex actually catches a wrong figure (guards the guard)", () => {
    expect(quotedDiscounts("une remise de 10 à 25 %")).toContain(25);
    expect(quotedDiscounts("a 15 % discount")).toContain(15);
  });

  test("no article promises a discount other than the real one", () => {
    const offenders = [];
    for (const article of ARTICLES) {
      for (const pct of quotedDiscounts(article.text)) {
        if (pct !== WEEKLY_DISCOUNT_PCT) offenders.push(`${article.id}: ${pct}%`);
      }
    }
    expect(offenders).toEqual([]);
  });
});

/** Runs one pattern per language over the corpus and returns what it caught. */
function claims(patterns, exempt = []) {
  return ARTICLES.filter(({ id }) => !exempt.includes(id.split("/")[0])).flatMap(({ id, text }) => {
    const lang = id.split("/")[1].replace(".md", "");
    return [...text.matchAll(patterns[lang])].map((match) => `${id}: "${match[0]}"`);
  });
}

describe("parking is free street parking, with no guard and no fence", () => {
  // The site's own FAQ says so. An article that promises a closed or guarded
  // car park, or a gated residence, sells a guest something that is not there.
  const PATTERNS = {
    fr: /parking[^.!?<>"|]{0,25}(?:sécuris|clos|fermé|privé)|résidentiel fermé|résidence sécurisée/giu,
    en: /\b(?:secured?|gated|private|guarded|closed)\b[ ,\w-]{0,12}(?:parking|car park)|secure residence|gated residential/giu,
    ar: /(?:موقف|مواقف)[^.!؟<>"|]{0,25}(?:آمن|مؤم(?:\u0651|\u064e)*ن|مغلق)|إطار(?:\u0627|\u064b)* سكني(?:\u0627|\u064b)* مغلق/gu,
  };

  test("the patterns catch the claims they are for", () => {
    expect("un parking gratuit et sécurisé").toMatch(PATTERNS.fr);
    expect("free, secure parking").toMatch(PATTERNS.en);
    expect("موقف سيارات مجاني ومؤمَّن").toMatch(PATTERNS.ar);
  });

  test("no article promises more", () => {
    // This one explains that the car park is not closed, in those words.
    expect(claims(PATTERNS, ["parking-residence-filfila"])).toEqual([]);
  });
});

describe("Larbi Ben M'hidi, the former Jeanne d'Arc beach, is 700 m away on foot", () => {
  // 7 km is how long the beach is, never how far it is.
  const PATTERNS = {
    fr: /à (?:environ )?7 km|\(~7 km\)|2 km des (?:premières )?plages/giu,
    en: /7 km away|\(~7 km\)|2 km from the (?:first |Filfila )?beach/giu,
    ar: /(?:بُ?عد|يبعد) (?:حوالي )?7 كل?م|\(~7 كل?م\)|2 كل?م (?:من|عن) (?:شواطئ|أولى)/gu,
  };

  test("the patterns catch the distances they are for", () => {
    expect("se trouve à environ 7 km").toMatch(PATTERNS.fr);
    expect("is about 7 km away").toMatch(PATTERNS.en);
    expect("على بعد حوالي 7 كم").toMatch(PATTERNS.ar);
  });

  test("no article puts it further", () => {
    expect(claims(PATTERNS)).toEqual([]);
  });

  // Guests know the beach by its former name, so each paragraph gives both.
  // The expressway to the beach has one name only, and keywords are not read.
  const BEACH = /Larbi Ben M['’]hidi|(?:ال|لل)عربي بن مهيدي/u;
  const FORMER_NAME = /Jeanne d['’]Arc|جان دارك/u;
  const EXEMPT = /voie rapide Skikda|M['’]hidi expressway|السريع سكيكدة|^ {2}- (?!q:)/u;
  const unexplained = (text) => text.split("\n").filter((line) => BEACH.test(line) && !FORMER_NAME.test(line) && !EXEMPT.test(line));

  test("no paragraph names it without the Jeanne d'Arc side", () => {
    expect(unexplained("La plage Larbi Ben M'hidi est à 700 m.")).toHaveLength(1);
    expect(unexplained("La plage Larbi Ben M'hidi (côté Jeanne d'Arc) est à 700 m.")).toEqual([]);
    expect(ARTICLES.filter(({ text }) => unexplained(text).length > 0).map(({ id }) => id)).toEqual([]);
    const locales = join(import.meta.dir, "../src/locales");
    expect(readdirSync(locales).filter((file) => unexplained(readFileSync(join(locales, file), "utf8")).length > 0)).toEqual([]);
  });
});

describe("the residence has no pool", () => {
  // Guests swim in the sea or at the two paid water parks nearby.
  const PATTERNS = {
    fr: /piscine (?:de|à) la résidence|notre piscine|rafraîchir à la piscine/giu,
    en: /(?:residence|our)(?:'s)? (?:swimming )?pool\b|cooling off (?:at|in) the pool/giu,
    ar: /مسبح (?:الإقامة|الريزيدونس)|في المسبح/gu,
  };

  test("the patterns catch the claims they are for", () => {
    expect("la piscine de la résidence offre").toMatch(PATTERNS.fr);
    expect("the residence's pool offers").toMatch(PATTERNS.en);
    expect("يوفر مسبح الإقامة").toMatch(PATTERNS.ar);
  });

  test("no article offers one", () => {
    // Exempt: the article that says there is none, and one about public pools.
    expect(claims(PATTERNS, ["piscine-residence-oasis", "skikda-famille-enfants"])).toEqual([]);
  });
});

describe("contact is by phone, WhatsApp or Telegram, never by email", () => {
  const PATTERNS = {
    fr: /\be-?mails?\b|\bcourriels?\b/giu,
    en: /\be-?mails?\b/giu,
    ar: /بريد(?:ًا)? (?:ال)?إلكتروني|البريد الإلكتروني|إيميل/gu,
  };

  test("the patterns catch the words they are for", () => {
    expect("par e-mail").toMatch(PATTERNS.fr);
    expect("Email remains usable").toMatch(PATTERNS.en);
    expect("عبر البريد الإلكتروني").toMatch(PATTERNS.ar);
  });

  test("no article sends a guest to an inbox nobody reads", () => {
    expect(claims(PATTERNS)).toEqual([]);
  });
});

describe("places are where the road says they are", () => {
  // Measured by road from Filfila: Stora is about 22 km away, just under
  // 30 minutes. Filfila already lies east of Skikda, so a trip east (Guerbès,
  // Chetaïbi) never goes back through the city.
  const STORA = {
    name: /Stora|ستور[ةا]/u,
    // A range ("5 à 15 minutes") is a walk or a waiting time, never this drive.
    time: /(?<!\d (?:à|to|إلى) )(?<![\dو])(?:1[05]|20)[\s-](?:min|دقيقة)|vingtaine de min|twenty[ -]min|عشرين دقيقة/iu,
    // A walk, or the time to be there before sunrise.
    other: /à pied|marche|\bwalk|on foot|سير|minutes (?:avant|before)|دقيقة (?:من )?قبل/iu,
  };
  // One paragraph, list item or table row at a time, read without its tags: the
  // time often stands in the next sentence or in another cell.
  const paragraphs = (text) => text.split(/<\/(?:p|li|tr|h2|h3)>|\n|(?<!\\)","|"\},\{"/u).map((part) => part.replace(/<[^>]+>/g, " "));
  const tooClose = (text) => paragraphs(text).filter((p) => STORA.name.test(p) && STORA.time.test(p) && !STORA.other.test(p));
  const DETOUR = {
    fr: /il faut d'abord rejoindre Skikda|demande de traverser Skikda|en traversant la ville de Skikda/giu,
    en: /first need to reach Skikda|requires crossing Skikda|by crossing the town of Skikda/giu,
    ar: /يجب أولاً الوصول إلى سكيكدة|عبور (?:مدينة )?سكيكدة (?:أولاً|ثم)/gu,
  };

  test("the patterns catch the claims they are for", () => {
    expect(tooClose("<p>Le <strong>port de Stora</strong>, à une vingtaine de minutes</p>")).toHaveLength(1);
    expect(tooClose("<tr><td>Stora harbour</td><td>~20 minutes by car</td></tr>")).toHaveLength(1);
    expect(tooClose("<p>تقع ستورة غرب المدينة. احسب حوالي 20 دقيقة بالسيارة.</p>")).toHaveLength(1);
    expect(tooClose("<p>Stora, à environ 30 minutes</p>")).toEqual([]);
    expect("Depuis Filfila, il faut d'abord rejoindre Skikda").toMatch(DETOUR.fr);
  });

  test("Stora is not twenty minutes away", () => {
    const offenders = ARTICLES.flatMap(({ id, text }) => tooClose(text).map((p) => `${id}: ${p.trim().slice(0, 200)}`));
    expect(offenders).toEqual([]);
  });

  test("a trip east does not go back through Skikda", () => {
    expect(claims(DETOUR)).toEqual([]);
  });
});

describe("Rusica Park has its own water park", () => {
  const PATTERNS = {
    fr: /Rusica Park est-il un parc aquatique \?"\s+a: "Non/giu,
    en: /Is Rusica Park a water park\?"\s+a: "No\b/giu,
    ar: /هل روزيكا بارك منتزه مائي؟"\s+a: "لا/gu,
  };

  test("no article denies it", () => {
    const raw = ["fr", "en", "ar"].filter((lang) =>
      readFileSync(join(BLOG_DIR, "rusica-park-filfila", `${lang}.md`), "utf8").match(PATTERNS[lang]),
    );
    expect(raw).toEqual([]);
  });
});

describe("swimming is banned on some beaches", () => {
  // Every summer an order of the wali lists the authorised and the banned
  // beaches. An article that denies it, or sends people to a beach from the
  // banned list without a word, is unsafe.
  const DENIED = {
    fr: /pas de (?:<strong>)?restriction (?:générale )?(?:de baignade|générale)|pas de (?:réglementation|texte)[^.]{0,80}(?:baignade|interdit)|baignade reste libre/giu,
    en: /no (?:<strong>)?general swimming restriction|no (?:uniform, documented regulation|publicly accessible text)|swimming remains free/giu,
    ar: /قيد(?:ًا|ٌ)? عام(?:ًا|ٌ)? (?:دائم )?للسباحة|تبقى السباحة حرة|لا يوجد (?:نظام موحّد وموثّق يمنع|نص متاح للعموم)/gu,
  };
  const BANNED_IN_2023 = /Calatines|كالاتين|Oued Saboune|وادي الصابون|Oued Tanji|وادي طنجي|El Hdjar|وادي الحجر/u;
  const RULES = "restrictions-baignade-skikda";

  test("the patterns catch the claims they are for", () => {
    expect("Il n'existe <strong>pas de restriction générale de baignade</strong>").toMatch(DENIED.fr);
    expect("There is <strong>no general swimming restriction</strong>").toMatch(DENIED.en);
    expect("لا يوجد <strong>قيد عام للسباحة</strong>").toMatch(DENIED.ar);
  });

  test("no article says that swimming is free everywhere", () => {
    expect(claims(DENIED)).toEqual([]);
  });

  test("an article that names a beach from the banned list links to the rules", () => {
    const silent = ARTICLES.filter(({ id, text }) => !id.startsWith(`${RULES}/`) && BANNED_IN_2023.test(text) && !text.includes(`/blog/${RULES}`));
    expect(silent.map(({ id }) => id)).toEqual([]);
  });
});

describe("every apartment is upstairs", () => {
  // The data has apartments on floors 1 to 3 and no lift. Promising a ground
  // floor or a step-free way in brings a guest who cannot climb the stairs.
  const CLAIM = {
    fr: /rez-de-chauss|plain-pied|sans (?:aucune? )?(?:escalier|marches?(?! d['’]approche| dangereu))/iu,
    en: /ground[- ]floor|step-free|(?:no|without|avoid(?:s|ing)?) (?:any )?(?:stairs|steps)/iu,
    ar: /(?:ال)?طابق (?:ال)?أرضي|(?:دون|بدون|بلا) (?:أي )?(?:سلالم|درج(?!ة| خطير)|أدراج)/u,
  };
  // A sentence that says there is none, or that asks or talks about elsewhere.
  const HONEST = {
    fr: /\b(?:aucune?s?|pas|ni|jamais|autre|ailleurs|hôtel|chercher|demander|dire si)\b|n['’]est|n['’]a |n['’]y|sans rez-de|\?/iu,
    en: /\b(?:no|not|none|never|neither|nor|isn['’]t|another|elsewhere|hotel|ask|look for|whether)\b(?! (?:any )?(?:stairs|steps))|\?/iu,
    ar: /لا |ليس|ليست|لم |أي شقة|غير|(?:دون|بدون|بلا) (?:ال)?طابق|فندق|آخر|أخرى|اسأل|السؤال|ما إذا|؟/u,
  };
  const sentences = (text) => text.replace(/<[^>]+>/g, "").split(/(?<=[.!?؟])\s|\n|(?<=")[,\s]/u);
  const promises = (text, lang) => sentences(text).filter((s) => CLAIM[lang].test(s) && !HONEST[lang].test(s));

  test("the apartments start on the first floor", () => {
    expect(Math.min(...allApartments.map(({ floor }) => floor))).toBe(1);
  });

  test("the patterns catch the claims they are for, and let an honest answer through", () => {
    expect(promises("Le studio est au rez-de-chaussée, sans escalier.", "fr")).toHaveLength(1);
    expect(promises("The ground-floor studio has no stairs.", "en")).toHaveLength(1);
    expect(promises("يقع الاستوديو في الطابق الأرضي.", "ar")).toHaveLength(1);
    expect(promises("Aucun appartement n'est au rez-de-chaussée.", "fr")).toEqual([]);
    expect(promises("Étages 1 à 3, sans ascenseur et sans rez-de-chaussée", "fr")).toEqual([]);
    expect(promises("الطوابق من 1 إلى 3، دون مصعد ودون طابق أرضي", "ar")).toEqual([]);
    expect(promises("There is no ground-floor apartment.", "en")).toEqual([]);
    expect(promises("لا توجد شقة في الطابق الأرضي.", "ar")).toEqual([]);
  });

  test("no article promises a ground floor or a way in without stairs", () => {
    const offenders = ARTICLES.flatMap(({ id, text }) =>
      promises(text, id.split("/")[1].replace(".md", "")).map((s) => `${id}: ${s.trim().slice(0, 160)}`),
    );
    expect(offenders).toEqual([]);
  });
});

describe("linen is provided once and is not changed during the stay", () => {
  // The owner confirmed it: no change, even for a week or more.
  const CLAIM = {
    fr: /(?:linge|literie|draps|serviettes)[^.!?]{0,80}(?:renouvel|chang[ée]e?s? (?:une fois|en milieu|à mi))|mi-séjour à partir de 7|serviettes dédiées/iu,
    en: /(?:linen|bedding|sheets|towels)[^.!?]{0,80}(?:renewed|refreshed|changed (?:once|mid))|mid-stay from 7|wellness towel/iu,
    ar: /(?:تُجدَّد|تُجدد|يُجدَّد|يُجدد|يُستبدل|متجددة)[^.!?]{0,60}(?:منتصف|وسط)|مناشف (?:مخصصة للعافية|عافية)|تجديد المفروشات في منتصف/u,
  };
  const promises = (text, lang) => text.replace(/<[^>]+>/g, "").split(/(?<=[.!?؟])\s|\n/u).filter((s) => CLAIM[lang].test(s));

  test("the patterns catch the claims they are for, and let the real rule through", () => {
    expect(promises("La literie et les serviettes sont renouvelées en milieu de séjour.", "fr")).toHaveLength(1);
    expect(promises("Bed linen and towels are renewed once, mid-stay.", "en")).toHaveLength(1);
    expect(promises("تُجدَّد المفروشات والمناشف مرة واحدة في منتصف الإقامة.", "ar")).toHaveLength(1);
    expect(promises("Le linge n'est pas changé pendant le séjour.", "fr")).toEqual([]);
    expect(promises("Linen is not changed during the stay.", "en")).toEqual([]);
    expect(promises("لا تُغيَّر المفروشات خلال الإقامة.", "ar")).toEqual([]);
  });

  test("no article promises a change of linen or a set of spa towels", () => {
    const offenders = ARTICLES.flatMap(({ id, text }) =>
      promises(text, id.split("/")[1].replace(".md", "")).map((s) => `${id}: ${s.trim().slice(0, 160)}`),
    );
    expect(offenders).toEqual([]);
  });
});

describe("no waterfall in the wilaya is confirmed", () => {
  // `cascades-wilaya-skikda` says that nobody could confirm one, so no other
  // article may offer waterfalls as an outing. A sentence that says so is fine.
  const WATERFALL = /\bcascades?\b|waterfall|شلال/iu;
  const DENIED = /confirm|مؤكد|تأكيد|Guelma|قالمة/iu;
  const promisesWaterfall = (text) => sentences(text).some((line) => WATERFALL.test(line) && !DENIED.test(line));

  test("the pattern catches the claim and lets the honest sentence pass", () => {
    expect(promisesWaterfall("Une voiture est utile pour Collo ou les cascades de l'arrière-pays.")).toBe(true);
    expect(promisesWaterfall("The wilaya's waterfalls take half a day.")).toBe(true);
    expect(promisesWaterfall("تستغرق شلالات الولاية نصف يوم.")).toBe(true);
    expect(promisesWaterfall("Aucune cascade n'a pu être confirmée dans la wilaya.")).toBe(false);
  });

  test("no other article offers one", () => {
    const offers = ARTICLES.filter(({ slug, text }) => slug !== "cascades-wilaya-skikda" && promisesWaterfall(text));
    expect(offers.map(({ id }) => id)).toEqual([]);
  });
});

test("Arabic articles write the name of the residence one way", () => {
  const transcribed = /ريزيد[وا]?نس|ريزدانس|أوازيس|أواسيس/u;
  expect(ARTICLES.filter(({ lang, text }) => lang === "ar" && transcribed.test(text)).map(({ id }) => id)).toEqual([]);
});

describe("the residence has no reception desk", () => {
  // Guests reach the owner by phone, WhatsApp or Telegram. Hotels do have a
  // desk, and "réception" is also a party, so only desk wordings are refused.
  const DESK = [
    /réception (?:de la résidence|de son hébergement|reste joignable)|dispose d'une réception|prévenir la réception/iu,
    /(?:residence|accommodation)['’]s (?:reception|front desk)|front desk remains|residence has a reception/iu,
    /استقبال الإقامة(?!\p{L})|الاستقبال متاح/u,
  ];
  const hasDesk = (text) => DESK.some((pattern) => pattern.test(text));

  test("the patterns catch a desk and let a party or a hotel pass", () => {
    expect(hasDesk("La réception reste joignable par WhatsApp.")).toBe(true);
    expect(hasDesk("Ask at the residence's front desk.")).toBe(true);
    expect(hasDesk("الاستفسار لدى استقبال الإقامة قبل الانطلاق")).toBe(true);
    expect(hasDesk("Une réception familiale demande l'accord du propriétaire. Un hôtel a une réception.")).toBe(false);
  });

  test("no article sends guests to one", () => {
    expect(ARTICLES.filter(({ text }) => hasDesk(text)).map(({ id }) => id)).toEqual([]);
  });
});
