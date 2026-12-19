import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL?.trim() ?? "";
const key = (
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY || ""
).trim();
const ownerStorageKey = "residence-calendar-owner";

export const calendarConfigured = Boolean(url && key);

let publicClient: SupabaseClient | undefined;
let ownerClient: SupabaseClient | undefined;

export function getPublicCalendarClient(): SupabaseClient {
  return (publicClient ??= createClient(url, key, {
    auth: {
      storageKey: "residence-calendar-public",
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  }));
}

export function hasStoredCalendarSession(): boolean {
  try {
    return Boolean(window.sessionStorage.getItem(ownerStorageKey));
  } catch {
    return false;
  }
}

// Owner authentication is created on demand and expires with the browser tab.
// The separate public client always sends an anonymous availability request.
export function getOwnerCalendarClient(): SupabaseClient {
  return (ownerClient ??= createClient(url, key, {
    auth: {
      storageKey: ownerStorageKey,
      storage: window.sessionStorage,
      detectSessionInUrl: false,
    },
  }));
}
