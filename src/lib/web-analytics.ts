/**
 * Cloudflare Web Analytics counts the visits. The site no longer goes through
 * Cloudflare's proxy, which used to add this script, so the pages carry it. The
 * token is public: it only names the site that the numbers belong to.
 */
export const ANALYTICS_SCRIPT = "https://static.cloudflareinsights.com/beacon.min.js";
export const ANALYTICS_CONFIG = JSON.stringify({ token: "3b0a25668ec940c89dc768c82ba046b7" });
