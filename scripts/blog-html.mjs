import { marked } from "marked";
import sanitizeHtml from "sanitize-html";
import {
  EXTRA_PERSON_FEE, SEASON_DISPLAY_ORDER, TIERS, WEEKLY_DISCOUNT_MIN_NIGHTS, WEEKLY_DISCOUNT_PCT, eurFrom, rateDzd,
} from "../src/data/pricing.ts";
import { SITE_URL } from "../src/lib/site-url.ts";

// ---------------------------------------------------------------
// Token replacement: dynamic prices from src/data/pricing.ts.
// Used by blog markdown via {{PRICING_TABLE}}, {{SEASON_TABLE}},
// {{EXTRA_PERSON_NOTE}}, {{TIER_STUDIO_EUR}} (lowest rate of the year),
// {{SUMMER_STUDIO_EUR}} (July and August), {{EXTRA_PERSON_EUR}}, etc.
// ---------------------------------------------------------------

const fmtDzd = (n) => joinThousands(n.toLocaleString("fr-FR").replace(/\u202f/g, " "));

/**
 * Holds "13 000" together with no-break spaces. A plain space lets the number
 * wrap, and in Arabic text it splits it in two: the reader sees "000 13".
 */
export function joinThousands(text) {
  return text.replace(/(?<!\d)\d{1,3}(?: \d{3})+(?!\d)/g, (number) => number.replaceAll(" ", "\u00a0"));
}

const I18N = {
  fr: {
    tableReference: "le tableau ci-dessous",
    tableLabel: "Tableau, défile sur le côté",
    headers: ["Format", "Capacité", "La nuit d'octobre à mai", "La nuit en juillet et août"],
    period: "La nuit",
    seasons: {
      base: "Octobre à mai",
      juneEarly: "1er – 14 juin",
      juneLate: "15 – 30 juin",
      summer: "Juillet et août",
      septEarly: "1er – 14 septembre",
      septLate: "15 – 30 septembre",
    },
    short: { studio: "Studio", f2: "F2", f2jacuzzi: "F2 avec jacuzzi", f3: "F3 avec terrasse" },
    persons: "pers.",
    rows: [
      { tier: "studio", label: "Studio Deluxe" },
      { tier: "f2", label: "F2 Classique / Moderne" },
      { tier: "f2jacuzzi", label: "F2 Jacuzzi & Sauna Norvégien" },
      { tier: "f3", label: "F3 Terrasse Privée" },
    ],
    extraPersonNote: `Tarifs valables pour la capacité indiquée. Possibilité d'ajouter jusqu'à <strong>${EXTRA_PERSON_FEE.maxExtra} personnes supplémentaires</strong> par appartement, moyennant un supplément de <strong>${EXTRA_PERSON_FEE.eur} €/nuit (${fmtDzd(EXTRA_PERSON_FEE.dzd)} DA)</strong> par personne.`,
  },
  en: {
    tableReference: "the table below",
    tableLabel: "Table, scrolls sideways",
    headers: ["Format", "Capacity", "Per night, October to May", "Per night, July and August"],
    period: "Per night",
    seasons: {
      base: "October to May",
      juneEarly: "1 – 14 June",
      juneLate: "15 – 30 June",
      summer: "July and August",
      septEarly: "1 – 14 September",
      septLate: "15 – 30 September",
    },
    short: { studio: "Studio", f2: "F2", f2jacuzzi: "F2 with jacuzzi", f3: "F3 with terrace" },
    persons: "pax",
    rows: [
      { tier: "studio", label: "Studio Deluxe" },
      { tier: "f2", label: "F2 Classic / Modern" },
      { tier: "f2jacuzzi", label: "F2 Jacuzzi & Norwegian Sauna" },
      { tier: "f3", label: "F3 Private Terrace" },
    ],
    extraPersonNote: `Rates valid for the listed capacity. Up to <strong>${EXTRA_PERSON_FEE.maxExtra} extra guests</strong> may be added per apartment, with a surcharge of <strong>€${EXTRA_PERSON_FEE.eur}/night (${fmtDzd(EXTRA_PERSON_FEE.dzd)} DA)</strong> per person.`,
  },
  ar: {
    tableReference: "الجدول أدناه",
    tableLabel: "جدول يُمرَّر أفقيًا",
    headers: ["الصيغة", "السعة", "الليلة من أكتوبر إلى ماي", "الليلة في جويلية وأوت"],
    period: "الليلة",
    seasons: {
      base: "من أكتوبر إلى ماي",
      juneEarly: "1 – 14 جوان",
      juneLate: "15 – 30 جوان",
      summer: "جويلية وأوت",
      septEarly: "1 – 14 سبتمبر",
      septLate: "15 – 30 سبتمبر",
    },
    short: { studio: "ستوديو", f2: "F2", f2jacuzzi: "F2 مع جاكوزي", f3: "F3 مع تراس" },
    persons: "أشخاص",
    rows: [
      { tier: "studio", label: "ستوديو ديلوكس" },
      { tier: "f2", label: "F2 كلاسيكية / حديثة" },
      { tier: "f2jacuzzi", label: "F2 جاكوزي وساونا نرويجية" },
      { tier: "f3", label: "F3 تراس خاص" },
    ],
    extraPersonNote: `الأسعار للسعة المعلنة. إمكانية إضافة حتى <strong>${EXTRA_PERSON_FEE.maxExtra === 2 ? "شخصين إضافيين" : `${EXTRA_PERSON_FEE.maxExtra} أشخاص إضافيين`}</strong> لكل شقة، برسم إضافي قدره <strong>${EXTRA_PERSON_FEE.eur} €/ليلة (${fmtDzd(EXTRA_PERSON_FEE.dzd)} DA)</strong> للشخص الواحد.`,
  },
};

const table = (headers, rows) => {
  const line = (cells, tag) => `<tr>${cells.map((cell) => `<${tag}>${cell}</${tag}>`).join("")}</tr>`;
  return `<table><thead>${line(headers, "th")}</thead><tbody>${rows.map((row) => line(row, "td")).join("")}</tbody></table>`;
};

const priceCell = (tier, season) => {
  const dzd = rateDzd(tier, season);
  return `${fmtDzd(dzd)} DA (${eurFrom(dzd)} €)`;
};

function buildPricingTable(lang) {
  const i = I18N[lang];
  return table(i.headers, i.rows.map(({ tier, label }) => [
    label, `${TIERS[tier].capacity} ${i.persons}`, priceCell(tier, "base"), priceCell(tier, "summer"),
  ]));
}

function buildSeasonTable(lang) {
  const i = I18N[lang];
  const tiers = i.rows.map(({ tier }) => tier);
  return table(
    [i.period, ...tiers.map((tier) => i.short[tier])],
    SEASON_DISPLAY_ORDER.map((season) => [i.seasons[season], ...tiers.map((tier) => priceCell(tier, season))]),
  );
}

/** July and August: one night, and the shortest stay that gets the discount. */
const SUMMER_TOKENS = Object.fromEntries(
  Object.keys(TIERS).flatMap((tier) => {
    const night = rateDzd(tier, "summer");
    const week = (night * WEEKLY_DISCOUNT_MIN_NIGHTS * (100 - WEEKLY_DISCOUNT_PCT)) / 100;
    return [["SUMMER", night], ["SUMMER_WEEK", week]].flatMap(([prefix, dzd]) => [
      [`{{${prefix}_${tier.toUpperCase()}_DZD}}`, fmtDzd(dzd)],
      [`{{${prefix}_${tier.toUpperCase()}_EUR}}`, String(eurFrom(dzd))],
    ]);
  }),
);

export function applyPriceTokens(text) {
  const subs = {
    ...SUMMER_TOKENS,
    "{{EXTRA_PERSON_EUR}}": String(EXTRA_PERSON_FEE.eur),
    "{{EXTRA_PERSON_DZD}}": fmtDzd(EXTRA_PERSON_FEE.dzd),
    "{{EXTRA_PERSON_MAX}}": String(EXTRA_PERSON_FEE.maxExtra),
    "{{TIER_STUDIO_EUR}}": String(TIERS.studio.eur),
    "{{TIER_STUDIO_DZD}}": fmtDzd(TIERS.studio.dzd),
    "{{TIER_F2_EUR}}": String(TIERS.f2.eur),
    "{{TIER_F2_DZD}}": fmtDzd(TIERS.f2.dzd),
    "{{TIER_F2JACUZZI_EUR}}": String(TIERS.f2jacuzzi.eur),
    "{{TIER_F2JACUZZI_DZD}}": fmtDzd(TIERS.f2jacuzzi.dzd),
    "{{TIER_F3_EUR}}": String(TIERS.f3.eur),
    "{{TIER_F3_DZD}}": fmtDzd(TIERS.f3.dzd),
  };
  let out = text;
  for (const [token, value] of Object.entries(subs)) {
    out = out.split(token).join(value);
  }
  return joinThousands(out);
}

// ---------------------------------------------------------------
// Sanitisation.
// Keep only the editorial HTML used by articles, before any HTML can reach the
// route. The sanitizer runs at build time and is never shipped to the browser.
// ---------------------------------------------------------------

function canonicalLink(href) {
  const url = URL.parse(href, SITE_URL);
  if (!url || url.origin !== SITE_URL || !/^\/(fr|en|ar)(\/[a-z\d-]+)*$/.test(url.pathname)) {
    return href;
  }
  // Keep relative and fragment-only links relative to their containing article.
  if (href.startsWith("/") && !href.startsWith("//")) return `${url.pathname}/${url.search}${url.hash}`;
  if (href.startsWith(`${SITE_URL}/`)) return `${SITE_URL}${url.pathname}/${url.search}${url.hash}`;
  return href;
}

const allowedClasses = ["p1", "p2", "p3"];
const editorialHtml = {
  allowedTags: [
    "h2", "h3", "h4", "h5", "h6", "p", "strong", "em", "b", "i", "s", "del", "sub", "sup",
    "blockquote", "a", "img", "ul", "ol", "li", "dl", "dt", "dd", "hr", "br", "pre", "code",
    "table", "caption", "thead", "tbody", "tfoot", "tr", "th", "td",
  ],
  allowedAttributes: {
    a: ["href", "title"],
    img: ["src", "alt", "title", "width", "height"],
    ol: ["start"],
    th: ["scope", "colspan", "rowspan", "align"],
    td: ["colspan", "rowspan", "align"],
  },
  allowedClasses: { p: allowedClasses, h2: allowedClasses, h3: allowedClasses },
  allowedSchemes: ["http", "https", "mailto", "tel"],
  allowedSchemesByTag: { img: ["http", "https"] },
  allowProtocolRelative: false,
  transformTags: {
    h1: "h2",
    a: (tagName, attribs) => ({
      tagName,
      attribs: attribs.href ? { ...attribs, href: canonicalLink(attribs.href) } : attribs,
    }),
  },
};

function expandPricingTables(markdown, lang) {
  const source = markdown.replaceAll("{{SEASON_TABLE}}", buildSeasonTable(lang));
  if (!source.includes("{{PRICING_TABLE}}")) return source;
  const pricing = buildPricingTable(lang);
  const reference = I18N[lang].tableReference;
  return source
    .replace(/^[\t ]*\{\{PRICING_TABLE\}\}[\t ]*$/gm, pricing)
    .replace(/(<p(?: class="p[123]")?>)([^\n]*?)\{\{PRICING_TABLE\}\}([^\n]*?)(<\/p>)/g,
      (_match, open, before, after, close) => {
        // A block table would terminate this paragraph in the browser. Keep a
        // localized reference in a sentence, and render the table after it.
        const sentenceStart = !before.trim() || /[.!?]$/.test(before.trimEnd());
        const label = sentenceStart ? reference[0].toUpperCase() + reference.slice(1) : reference;
        const text = `${before}${after.trimStart().startsWith("{{EXTRA_PERSON_NOTE}}") || !after.trim() ? "" : label}${after}`.trim();
        return `${text ? `${open}${text}${close}\n\n` : ""}${pricing}\n\n`;
      },
    );
}

/**
 * Gives each table its own scroll frame, so four columns on a phone scroll
 * inside the article instead of running off the screen. The frame takes
 * keyboard focus, as a scroller without a link inside has to. Runs after the
 * sanitizer, which would strip it, on markup the sanitizer has balanced.
 */
function frameTables(html, lang) {
  const open = `<div class="table-scroll" role="group" tabindex="0" aria-label="${I18N[lang].tableLabel}">`;
  return html.replace(/<table>[\s\S]*?<\/table>/g, (table) => `${open}${table}</div>`);
}

export function renderBlogBody(source, lang) {
  const markdown = expandPricingTables(applyPriceTokens(source), lang)
    .replaceAll("{{EXTRA_PERSON_NOTE}}", I18N[lang].extraPersonNote);
  return frameTables(sanitizeHtml(marked.parse(markdown, { async: false }), editorialHtml), lang);
}

const WORDS_PER_MINUTE = 200;

/** Whole minutes, at least one. A price joined by a no-break space is one word. */
export function readingMinutes(text) {
  const words = text.match(/[^ \n\r\t]+/g)?.length ?? 0;
  return Math.max(1, Math.ceil(words / WORDS_PER_MINUTE));
}
