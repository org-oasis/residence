import * as z from "zod";
import { SITE_URL } from "../../src/lib/site-url.ts";
import { searchPages } from "./search.js";
import { StayError, estimateStay } from "./stay.js";

const language = z.enum(["fr", "en", "ar"]);
const dinars = (amount) => `${amount.toLocaleString("en-US")} DZD`;
const pageOf = (slug, lang) => `${SITE_URL}/${lang}/apartments/${slug}/`;

const bookingNote = ({ contact }) =>
  `These are estimates from the published rates. They do not say that the dates are free. The residence confirms the price and the dates, and takes the booking, on WhatsApp (${contact.whatsapp}), Telegram (${contact.telegram}) or by phone (${contact.phone}).`;

function describeApartment(home, site, lang) {
  return {
    apartment: home.slug,
    number: home.number,
    name: home.names[lang],
    type: home.type,
    sizeM2: home.sizeM2,
    beds: home.beds,
    floor: home.floor,
    guestsIncluded: home.guests,
    guestsMax: home.guests + site.pricing.extraGuest.max,
    fromDzdPerNight: site.pricing.base[home.tier],
    features: home.features,
    url: pageOf(home.slug, lang),
    airbnb: home.airbnb,
  };
}

/**
 * Everything an agent can ask for. The MCP server, the A2A agent and their
 * cards all read this list, so they cannot promise different things. Each tool
 * only reads public data and answers with text and with the same facts as data.
 */
export const TOOLS = [
  {
    name: "search_site",
    title: "Search the site",
    description: "Find pages of Résidence Oasis by keywords: apartments, house rules, beaches and guides to Filfila and Skikda, Algeria. Returns titles, descriptions and links to cite.",
    input: z.strictObject({
      query: z.string().trim().min(1).max(160).describe("Keywords in French, English or Arabic"),
      language: language.optional().describe("Language of the pages"),
      limit: z.int().min(1).max(20).optional().describe("How many pages, 10 by default"),
    }),
    examples: ["plage Jeanne d'Arc", "house rules pets"],
    run(site, input) {
      const results = searchPages(site, input);
      return { text: resultsAsMarkdown(results), data: { results } };
    },
  },
  {
    name: "list_apartments",
    title: "List the apartments",
    description: "The seven furnished apartments with size, beds, floor, guests, features, lowest nightly price and page. Can be narrowed to those that take a number of guests.",
    input: z.strictObject({
      guests: z.int().min(1).max(30).optional().describe("Only apartments that can take this many people"),
      language: language.optional().describe("Language of the names and links, French by default"),
    }),
    examples: ["Which apartments take 6 people?", "Quels appartements ont un jacuzzi ?"],
    run(site, { guests = 1, language: lang = "fr" }) {
      const apartments = site.apartments
        .map((home) => describeApartment(home, site, lang))
        .filter(({ guestsMax }) => guests <= guestsMax);
      const lines = apartments.map((home) =>
        `- [${home.name} N°${home.number}](${home.url}): ${home.sizeM2} m², ${home.beds} beds, floor ${home.floor}, ${home.guestsIncluded} guests (up to ${home.guestsMax} with a supplement), from ${dinars(home.fromDzdPerNight)} a night`);
      return { text: lines.join("\n") || `No apartment takes ${guests} guests.`, data: { apartments } };
    },
  },
  {
    name: "estimate_stay",
    title: "Estimate the price of a stay",
    description: "Price of a stay between two dates at the published rates, with the seasons, the discount for long stays and extra guests. For one apartment or for each that fits. It does not check availability and books nothing.",
    input: z.strictObject({
      arrival: z.string().max(10).describe("First night, YYYY-MM-DD"),
      departure: z.string().max(10).describe("Day of departure, YYYY-MM-DD"),
      guests: z.int().min(1).max(30).optional().describe("Number of people"),
      apartment: z.string().max(40).optional().describe("Apartment from list_apartments, such as f2-jacuzzi-3. Leave it out to compare all"),
    }),
    examples: ["Price from 2027-07-10 to 2027-07-17 for 4 guests"],
    run(site, input) {
      const stay = estimateStay(site, input);
      const lines = stay.estimates.map((estimate) => {
        const details = [
          estimate.longStayDiscountDzd && `${dinars(estimate.longStayDiscountDzd)} long stay discount deducted`,
          estimate.extraGuests && `${dinars(estimate.extraGuestsTotalDzd)} for ${estimate.extraGuests} extra ${estimate.extraGuests === 1 ? "guest" : "guests"} included`,
        ].filter(Boolean).join(", ");
        return `- [${estimate.apartment}](${pageOf(estimate.apartment, "fr")}): ${dinars(estimate.totalDzd)} (about ${estimate.totalEurApprox} EUR)${details && `, ${details}`}`;
      });
      const note = bookingNote(site);
      return {
        text: `${stay.nights} nights, ${stay.arrival} to ${stay.departure}, ${stay.guests} guests:\n\n${lines.join("\n")}\n\n${note}`,
        data: { ...stay, currency: site.pricing.currency, note, contact: site.contact },
      };
    },
  },
];

/** What every tool promises: it only reads. */
export const READ_ONLY = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };

/** The tools as MCP describes them, for the server card and for the visitor's browser (vite.config.ts). */
export const TOOL_CARDS = TOOLS.map(({ name, title, description, input }) => {
  const { $schema: _, ...inputSchema } = z.toJSONSchema(input);
  return { name, title, description, inputSchema, annotations: READ_ONLY };
});

export function resultsAsMarkdown(results) {
  if (!results.length) return "No page of the site matches these words.";
  return results.map(({ title, url, description }) => `- [${title.replace(/[[\]]/g, "\\$&")}](${url}): ${description}`).join("\n");
}

/** Runs a tool. An answer that says what was wrong has `failed` set, and `unavailable` when it was not the question. */
export async function runTool(tool, input, loadSite) {
  const parsed = tool.input.safeParse(input);
  if (!parsed.success) return { failed: true, text: z.prettifyError(parsed.error) };
  try {
    return tool.run(await loadSite(), parsed.data);
  } catch (error) {
    if (error instanceof StayError) return { failed: true, text: error.message };
    console.error("agent tool failed", tool.name, error);
    return { failed: true, unavailable: true, text: `The site's data cannot be read at the moment. Try again later, or read ${SITE_URL}/llms.txt.` };
  }
}
