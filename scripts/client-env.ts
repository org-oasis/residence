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

/** Prevent accidental secret publication; the server still validates credentials. */
export function validateClientEnv(env: Record<string, string | undefined>): void {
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
