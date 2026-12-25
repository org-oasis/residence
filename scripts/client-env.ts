/** Google browser keys: "AIza" and 35 more URL-safe characters. */
const GOOGLE_KEY = /^AIza[0-9A-Za-z_-]{35}$/;
const PLACE_ID = /^[0-9A-Za-z_-]{10,}$/;

/**
 * The live Google reviews need a browser key and the residence's place ID, or
 * neither. The key ships in the page by design, so it must be a browser key
 * restricted to the site's referrers and to Places API (New).
 */
export function validateClientEnv(env: Record<string, string | undefined>): void {
  const key = env.VITE_GOOGLE_MAPS_API_KEY?.trim() ?? "";
  const place = env.VITE_GOOGLE_PLACE_ID?.trim() ?? "";
  if (!key && !place) return;
  if (!key || !place) throw new Error("Set both VITE_GOOGLE_MAPS_API_KEY and VITE_GOOGLE_PLACE_ID, or leave both empty to keep the built-in reviews.");
  if (!GOOGLE_KEY.test(key)) throw new Error("VITE_GOOGLE_MAPS_API_KEY must be a Google browser API key (it starts with AIza).");
  if (!PLACE_ID.test(place)) throw new Error("VITE_GOOGLE_PLACE_ID must be a Google place ID, such as ChIJ followed by letters and digits.");
}
