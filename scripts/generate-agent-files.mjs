// The files for AI agents, written at postbuild from the finished pages:
//
//   agents.json    the apartments, the prices and the list of pages. The
//                  Cloudflare Worker (infra/worker) answers from it, so a new
//                  price or article reaches agents without deploying the Worker.
//   llms-full.txt  llms.txt followed by the full text of every French page that
//                  is not an article: with the articles it would weigh 3.4 MB.
//   .well-known/   the catalogs that lead to the Worker, and auth.md
//                  (infra/worker/discovery.js).

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { allApartments, contactInfo, siteConfig } from "../src/data/appData.ts";
import {
  DZD_PER_EUR,
  EXTRA_PERSON_FEE,
  SEASON_RATES_DZD,
  SEASON_WINDOWS,
  WEEKLY_DISCOUNT_MIN_NIGHTS,
  WEEKLY_DISCOUNT_PCT,
  tierForType,
} from "../src/data/pricing.ts";
import { dictFor } from "../src/lib/i18n.ts";
import { LOCALES } from "../src/lib/locales.ts";
import { SITE_URL } from "../src/lib/site-url.ts";
import { siteFiles } from "../infra/worker/discovery.js";
import { searchTextOf } from "../infra/worker/search.js";
import { pageFacts } from "./page-markdown.mjs";
import { sitemapRoutes } from "./sitemap-routes.mjs";

const BUILD = resolve(import.meta.dirname, "../build/client");

const apartments = allApartments.map(({ id, name, slug, type, size, beds, floor, capacity, features, airbnbLink }) => ({
  slug,
  number: Number(id),
  names: Object.fromEntries(LOCALES.map((lang) => [lang, dictFor(lang).apartmentNames[name]])),
  type,
  tier: tierForType(type),
  sizeM2: size,
  beds,
  floor,
  guests: capacity,
  features,
  airbnb: airbnbLink,
}));

const pricing = {
  currency: "DZD",
  dzdPerEur: DZD_PER_EUR,
  /** Nightly rates outside the dated seasons. */
  base: SEASON_RATES_DZD.base,
  /** MM-DD, first night included, `to` excluded. */
  seasons: SEASON_WINDOWS.map(({ key, from, to }) => ({ from, to, rates: SEASON_RATES_DZD[key] })),
  longStay: { minNights: WEEKLY_DISCOUNT_MIN_NIGHTS, percentOff: WEEKLY_DISCOUNT_PCT },
  extraGuest: { perNight: EXTRA_PERSON_FEE.dzd, max: EXTRA_PERSON_FEE.maxExtra },
};

const pages = sitemapRoutes().map(({ path }) => {
  const html = readFileSync(join(BUILD, path, "index.html"), "utf8");
  const { heading: title, description } = pageFacts(html);
  return { path: `${path}/`, lang: path.split("/")[1], title, description, search: searchTextOf({ title, description }) };
});

const contact = {
  phone: contactInfo.phone.primary,
  whatsapp: contactInfo.social.whatsapp,
  telegram: contactInfo.social.telegram,
};

writeFileSync(
  join(BUILD, "agents.json"),
  JSON.stringify({ name: siteConfig.name, url: SITE_URL, contact, pricing, apartments, pages }),
);

const fullText = pages
  .filter(({ path }) => path.startsWith("/fr/") && !path.startsWith("/fr/blog/"))
  .map(({ path }) => readFileSync(join(BUILD, path, "index.md"), "utf8").trim());
const full = [readFileSync(join(BUILD, "llms.txt"), "utf8").trim(), ...fullText].join("\n\n---\n\n");
writeFileSync(join(BUILD, "llms-full.txt"), `${full}\n`);

const catalogs = Object.entries(await siteFiles());
for (const [path, text] of catalogs) {
  mkdirSync(dirname(join(BUILD, path)), { recursive: true });
  writeFileSync(join(BUILD, path), text);
}

console.log(`Generated agents.json (${pages.length} pages), llms-full.txt (${fullText.length} pages) and ${catalogs.length} catalogs → build/client/`);
