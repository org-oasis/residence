import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL?.trim() ?? "";
const key = (
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY || ""
).trim();

export const calendarConfigured = Boolean(url && key);

let publicClient: SupabaseClient | undefined;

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
