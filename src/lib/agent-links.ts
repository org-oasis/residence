/**
 * The catalogs for AI agents. The build publishes them with the site
 * (scripts/generate-agent-files.mjs), and every page links to them, so that an
 * agent finds the rest from any page.
 */
export const CATALOGS = {
  api: "/.well-known/api-catalog",
  ai: "/.well-known/ai-catalog.json",
  mcp: "/.well-known/mcp/server-card.json",
  a2a: "/.well-known/agent-card.json",
  skills: "/.well-known/agent-skills/index.json",
} as const;

export const MCP_TYPE = "application/mcp-server-card+json";
export const A2A_TYPE = "application/a2a-agent-card+json";

export const AGENT_LINKS = [
  { rel: "api-catalog", href: CATALOGS.api },
  { rel: "ai-catalog", href: CATALOGS.ai },
  { rel: "service-desc", href: CATALOGS.mcp, type: MCP_TYPE },
  { rel: "service-desc", href: CATALOGS.a2a, type: A2A_TYPE },
  { rel: "describedby", href: CATALOGS.skills },
  { rel: "service-doc", href: "/llms.txt", type: "text/plain" },
] as const;
