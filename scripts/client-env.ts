import { Buffer } from "node:buffer";

function isPublicKey(value: string): boolean {
  if (value.startsWith("sb_publishable_") && value.length > "sb_publishable_".length) return true;
  const parts = value.split(".");
  if (parts.length !== 3) return false;
  try {
    const claims: unknown = JSON.parse(Buffer.from(parts[1], "base64url").toString("utf8"));
    return typeof claims === "object" && claims !== null && "role" in claims && claims.role === "anon";
  } catch {
    return false;
  }
}

/** Google browser keys: "AIza" and 35 more URL-safe characters. */
const GOOGLE_KEY = /^AIza[0-9A-Za-z_-]{35}$/;
const PLACE_ID = /^[0-9A-Za-z_-]{10,}$/;

/**
 * The live Google reviews need a browser key and the residence's place ID, or
 * neither. The key ships in the page by design, so it must be a browser key
 * restricted to the site's referrers and to Places API (New).
 */
function validateGoogleEnv(env: Record<string, string | undefined>): void {
  const key = env.VITE_GOOGLE_MAPS_API_KEY?.trim() ?? "";
  const place = env.VITE_GOOGLE_PLACE_ID?.trim() ?? "";
  if (!key && !place) return;
  if (!key || !place) throw new Error("Set both VITE_GOOGLE_MAPS_API_KEY and VITE_GOOGLE_PLACE_ID, or leave both empty to keep the built-in reviews.");
  if (!GOOGLE_KEY.test(key)) throw new Error("VITE_GOOGLE_MAPS_API_KEY must be a Google browser API key (it starts with AIza).");
  if (!PLACE_ID.test(place)) throw new Error("VITE_GOOGLE_PLACE_ID must be a Google place ID, such as ChIJ followed by letters and digits.");
}

/** Prevent accidental secret publication; the server still validates credentials. */
export function validateClientEnv(env: Record<string, string | undefined>): void {
  validateGoogleEnv(env);
  const keyNames = ["VITE_SUPABASE_PUBLISHABLE_KEY", "VITE_SUPABASE_ANON_KEY"] as const;
  for (const name of keyNames) {
    const key = env[name]?.trim();
    if (key && !isPublicKey(key)) {
      throw new Error(`${name} must contain a publishable key or legacy anon key. Never use a secret or service-role key in VITE_ variables.`);
    }
  }
  const endpoint = env.VITE_SUPABASE_URL?.trim();
  const hasKey = keyNames.some((name) => Boolean(env[name]?.trim()));
  if (!endpoint && !hasKey) return;
  if (!endpoint || !hasKey) throw new Error("Set both VITE_SUPABASE_URL and a publishable key, or leave both empty to disable the calendar.");
  let url: URL;
  try {
    url = new URL(endpoint);
  } catch {
    throw new Error("VITE_SUPABASE_URL must be a valid HTTPS project URL.");
  }
  const local = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
  if (url.protocol !== "https:" && !(local && url.protocol === "http:")) {
    throw new Error("VITE_SUPABASE_URL must use HTTPS (HTTP is allowed only for localhost).");
  }
  if (url.username || url.password || url.search || url.hash || url.pathname !== "/") {
    throw new Error("VITE_SUPABASE_URL must be the project origin, without credentials, a path, query, or fragment.");
  }
}
