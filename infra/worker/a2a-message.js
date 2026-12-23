import { TOOLS } from "./tools.js";

export const skillId = ({ name }) => name.replaceAll("_", "-");
const toolNamed = (name) => TOOLS.find((tool) => tool.name === name);

export const isMessage = (message) =>
  message?.role === "ROLE_USER" && typeof message.messageId === "string" && Array.isArray(message.parts) && message.parts.length > 0;

/** The parts this agent can read. */
export const readableParts = ({ parts }) =>
  parts.filter((part) => typeof part?.text === "string" || (part?.data && typeof part.data === "object"));

const textOf = (parts) => parts.map(({ text }) => (typeof text === "string" ? text : "")).join(" ").trim();

/** The names of the apartments, or none when the site cannot be read. */
export const slugsOf = async (loadSite) => (await loadSite().catch(() => null))?.apartments.map(({ slug }) => slug) ?? [];

const ABOUT_APARTMENTS = /\b(apartments?|appartements?|studio|f2|f3|jacuzzi|sauna|rooms?|logements?|guests?|personnes?|people|price|prices|prix|tarifs?)\b|شقة|شقق|سعر|أسعار/iu;

/** The dates, the number of people and the apartment that a text names. */
function detailsIn(text, slugs) {
  const guests = Number(/(\d{1,2})\s*(?:guests?|people|persons?|personnes?|adultes?|adults?|أشخاص)/iu.exec(text)?.[1]) || undefined;
  const apartment = slugs.find((slug) => text.toLowerCase().includes(slug));
  return { dates: text.match(/\b\d{4}-\d{2}-\d{2}\b/g) ?? [], ...(guests && { guests }), ...(apartment && { apartment }) };
}

/** Fixed rules, no language model: two dates ask for a price, an apartment word for the list, the rest is a search. */
export function chooseTool(text, slugs) {
  const { dates: [arrival, departure], ...details } = detailsIn(text, slugs);
  if (arrival && departure) return ["estimate_stay", { arrival, departure, ...details }];
  if (ABOUT_APARTMENTS.test(text)) return ["list_apartments", details.guests ? { guests: details.guests } : {}];
  return ["search_site", { query: text.slice(0, 160) }];
}

/**
 * The tool a message asks for, and its input. `{"skill": "estimate-stay",
 * "arguments": {...}}` in a data part names it outright; a name that does not
 * exist gives no tool.
 */
export async function understand(parts, loadSite) {
  const named = parts.find(({ data }) => typeof data?.skill === "string")?.data;
  if (named) return { tool: TOOLS.find((tool) => skillId(tool) === named.skill), input: named.arguments ?? {} };
  const [name, input] = chooseTool(textOf(parts), await slugsOf(loadSite));
  return { tool: toolNamed(name), input };
}

/** What a message adds to the arguments that a price estimate already has. */
export async function addDetails(known, parts, loadSite) {
  const given = parts.find(({ data }) => data?.arguments && typeof data.arguments === "object")?.data.arguments;
  if (given) return { ...known, ...given };
  const { dates, ...details } = detailsIn(textOf(parts), await slugsOf(loadSite));
  const [first, second] = dates;
  const stay = second ? { arrival: first, departure: second } : first && { [known.arrival ? "departure" : "arrival"]: first };
  return { ...known, ...details, ...stay };
}

export const UNKNOWN_SKILL = { failed: true, text: `Unknown skill. Use one of: ${TOOLS.map(skillId).join(", ")}.` };

/** An answer as the parts of a message or of a saved result. */
export const answerParts = ({ text, data }) => [{ text, mediaType: "text/markdown" }, ...(data ? [{ data, mediaType: "application/json" }] : [])];

/** An answer that is not kept anywhere. */
export const asMessage = (question, answer) => ({
  message: {
    messageId: crypto.randomUUID(),
    contextId: typeof question.contextId === "string" ? question.contextId : crypto.randomUUID(),
    role: "ROLE_AGENT",
    parts: answerParts(answer),
  },
});
