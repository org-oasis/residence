import { A2A_TYPE, CATALOGS, MCP_TYPE } from "../../src/lib/agent-links.ts";
import { CONTENT_SIGNAL } from "../../src/lib/content-signal.ts";
import { AGENTS_URL, SITE_URL } from "../../src/lib/site-url.ts";
import { skillId } from "./a2a-message.js";
import { SERVER_INFO } from "./mcp.js";
import { SECURITY_SCHEMES, SERVER_METADATA, SIGN_UP_GUIDE, resourceOf } from "./signup-docs.js";
import { TOOLS, TOOL_CARDS } from "./tools.js";

const NAME = "Résidence Oasis";
const SUMMARY = "Seven furnished apartments by the night in Filfila, Skikda, Algeria, 600 m from the beach. Search the site, list the apartments and estimate the price of a stay.";
/** A file: the site has it, also when the Worker does not answer. */
const at = (path) => `${SITE_URL}${path}`;
/** What only the Worker can answer. */
const live = (path) => `${AGENTS_URL}${path}`;

export const SEARCH = "/.well-known/search";
const SKILL_NAME = "residence-oasis-stay";
const SKILL_FILE = `/.well-known/agent-skills/${SKILL_NAME}/SKILL.md`;
const SKILL_DESCRIPTION = "Answer questions about a stay at Résidence Oasis in Filfila, Skikda, Algeria: choose an apartment, estimate the price for given dates, and hand the booking over to the residence. Use when someone asks about this residence or for a furnished apartment near the beaches of Skikda.";

const mcpCard = {
  version: "1.0",
  protocolVersion: "2025-11-25",
  serverInfo: SERVER_INFO,
  description: SUMMARY,
  documentationUrl: at("/llms.txt"),
  transport: { type: "streamable-http", endpoint: live("/mcp") },
  capabilities: { tools: { listChanged: true } },
  tools: TOOL_CARDS,
};

const agentCard = {
  name: NAME,
  description: `${SUMMARY} It follows fixed rules and answers at once, without a sign-up. An agent that signs up can have its tasks saved. It does not check availability or take bookings: the residence does, on WhatsApp, Telegram or by phone.`,
  version: SERVER_INFO.version,
  provider: { organization: NAME, url: SITE_URL },
  documentationUrl: at("/llms.txt"),
  iconUrl: at("/icon-512.png"),
  supportedInterfaces: [{ url: live("/a2a"), protocolBinding: "JSONRPC", protocolVersion: "1.0" }],
  capabilities: { streaming: false, pushNotifications: false, extendedAgentCard: false },
  securitySchemes: SECURITY_SCHEMES,
  defaultInputModes: ["text/plain", "application/json"],
  defaultOutputModes: ["text/markdown", "application/json"],
  skills: TOOLS.map((tool) => ({
    id: skillId(tool),
    name: tool.title,
    description: `${tool.description} Arguments: ${Object.keys(tool.input.shape).join(", ")}.`,
    tags: ["accommodation", "skikda", "algeria"],
    examples: tool.examples,
  })),
};

const apiCatalog = {
  linkset: [
    { anchor: live("/mcp"), "service-desc": [{ href: at(CATALOGS.mcp), type: MCP_TYPE }], "service-doc": [{ href: at("/llms.txt"), type: "text/plain" }] },
    { anchor: live("/a2a"), "service-desc": [{ href: at(CATALOGS.a2a), type: A2A_TYPE }], "service-doc": [{ href: at("/llms.txt"), type: "text/plain" }, { href: live("/auth.md"), type: "text/markdown" }] },
  ],
};

const aiCatalog = {
  specVersion: "1.0",
  host: { displayName: NAME, identifier: SITE_URL, url: SITE_URL },
  entries: [
    { identifier: "urn:air:residence-oasis.com:server:public", displayName: NAME, description: SUMMARY, type: MCP_TYPE, url: at(CATALOGS.mcp) },
    { identifier: "urn:air:residence-oasis.com:agent:public", displayName: `${NAME} agent`, description: agentCard.description, type: A2A_TYPE, url: at(CATALOGS.a2a) },
  ].map((entry) => ({ ...entry, representativeQueries: TOOLS.flatMap(({ examples }) => examples) })),
};

const readiness = {
  site: SITE_URL,
  signal: CONTENT_SIGNAL,
  guide: at("/llms.txt"),
  index: at("/agents.json"),
  search: `${live(SEARCH)}?q={query}`,
  endpoint: live("/mcp"),
  card: at(CATALOGS.mcp),
  tools: TOOLS.map(({ name }) => name),
  a2a: { card: at(CATALOGS.a2a), endpoint: live("/a2a"), protocolVersion: "1.0", auth: { required: false, guide: live("/auth.md") } },
};

const skill = `---
name: ${SKILL_NAME}
description: ${SKILL_DESCRIPTION}
---

# A stay at Résidence Oasis

1. Find the apartment. Call \`list_apartments\` on the MCP server ${live("/mcp")}, or read ${at("/llms.txt")}.
2. Estimate the price. Call \`estimate_stay\` with the dates and the number of people. Give the result as an estimate, in dinars first.
3. For a question about the rules, the beaches or the region, call \`search_site\`, or open ${live(SEARCH)}?q=KEYWORDS. Cite the page.
4. Hand over the booking. Give the guest the WhatsApp, Telegram or phone contact from the estimate, and a message with the apartment, the dates and the number of people.

Without tools, read any page as Markdown: put \`.md\` in place of the last slash of its address.

## Limits

- Nothing here says whether the dates are free. Never tell the guest that an apartment is available or booked.
- Booking is not possible through an agent. The residence confirms the dates and the price itself.
- The residence has no email address for guests. Do not suggest one.
- Prices are per night and per apartment. Quote them from the tools or the pages, never from memory.
`;

const json = (value) => JSON.stringify(value);
const JSON_TYPE = "application/json; charset=utf-8";
const FILES = {
  [CATALOGS.api]: ['application/linkset+json; profile="https://www.rfc-editor.org/info/rfc9727"', json(apiCatalog)],
  [CATALOGS.ai]: [JSON_TYPE, json(aiCatalog)],
  [CATALOGS.mcp]: [JSON_TYPE, json(mcpCard)],
  [CATALOGS.a2a]: [JSON_TYPE, json(agentCard)],
  "/.well-known/agent-readiness.json": [JSON_TYPE, json(readiness)],
  [SKILL_FILE]: ["text/markdown; charset=utf-8", skill],
  ...SIGN_UP_GUIDE,
};
const WORKER_FILES = { ...FILES, ...SERVER_METADATA, ...resourceOf(AGENTS_URL) };

async function skillsIndex() {
  const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(skill)));
  return json({
    $schema: "https://schemas.agentskills.io/discovery/0.2.0/schema.json",
    skills: [{ name: SKILL_NAME, type: "skill-md", description: SKILL_DESCRIPTION, url: SKILL_FILE, digest: `sha256:${digest.toHex?.() ?? [...digest].map((byte) => byte.toString(16).padStart(2, "0")).join("")}` }],
  });
}

/**
 * Address to content, for the build to publish with the site. An agent that only
 * knows the main domain finds the sign-up from there: `resourceOf` names the
 * Worker as the server that gives the tokens.
 */
export async function siteFiles() {
  const texts = Object.entries({ ...FILES, ...resourceOf(SITE_URL) }).map(([path, [, text]]) => [path, text]);
  return Object.fromEntries([...texts, [CATALOGS.skills, await skillsIndex()]]);
}

/** The Worker has the same files at its own address. Null for any other address. */
export async function discoveryResponse(pathname) {
  const [type, body] = pathname === CATALOGS.skills ? [JSON_TYPE, await skillsIndex()] : WORKER_FILES[pathname] ?? [];
  if (!body) return null;
  return new Response(body, {
    headers: { "Content-Type": type, "Cache-Control": "public, max-age=3600", "Access-Control-Allow-Origin": "*", "X-Content-Type-Options": "nosniff", "X-Robots-Tag": "noindex" },
  });
}
