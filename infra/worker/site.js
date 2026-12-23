import { SITE_URL } from "../../src/lib/site-url.ts";

const DATA_URL = `${SITE_URL}/agents.json`;
const KEEP_MS = 5 * 60 * 1000;

async function fetchSite() {
  const response = await fetch(new Request(DATA_URL), { cf: { cacheEverything: true, cacheTtl: 600 } });
  if (!response.ok) throw new Error(`agents.json answered ${response.status}`);
  return response.json();
}

/**
 * The apartments, prices and pages that the site publishes at each deployment
 * (scripts/generate-agent-files.mjs), read again every few minutes. A failed
 * read is not kept: the next request tries again.
 */
export function createSiteLoader(read = fetchSite, now = Date.now) {
  let kept = null;
  return async function loadSite() {
    if (kept && now() - kept.at < KEEP_MS) return kept.site;
    const site = await read();
    kept = { site, at: now() };
    return site;
  };
}
