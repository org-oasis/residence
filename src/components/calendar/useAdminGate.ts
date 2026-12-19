import { useEffect, useState } from "react";
import type { Session, SupabaseClient } from "@supabase/supabase-js";
import { getOwnerCalendarClient, hasStoredCalendarSession } from "@/services/supabase";

export function useAdminGate() {
  const [client, setClient] = useState<SupabaseClient | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [checked, setChecked] = useState<{ token: string; allowed: boolean } | null>(null);
  const token = session?.access_token;

  useEffect(() => {
    if (!hasStoredCalendarSession()) return;
    try {
      setClient(getOwnerCalendarClient());
    } catch {
      // An invalid or inaccessible local session must not block public browsing.
    }
  }, []);

  useEffect(() => {
    if (!client) return;
    const { data: { subscription } } = client.auth.onAuthStateChange((event, nextSession) => {
      setSession(nextSession);
      if (event === "SIGNED_OUT") setChecked(null);
    });
    return () => subscription.unsubscribe();
  }, [client]);

  useEffect(() => {
    if (!client || !token) return;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      setChecked({ token, allowed: false });
      controller.abort();
    }, 12_000);
    // Do the RPC outside the auth listener, after the SDK has committed its session.
    void (async () => {
      try {
        const { data, error } = await client.rpc("calendar_is_admin").abortSignal(controller.signal);
        if (!controller.signal.aborted) setChecked({ token, allowed: !error && data === true });
      } catch {
        if (!controller.signal.aborted) setChecked({ token, allowed: false });
      } finally {
        clearTimeout(timer);
      }
    })();
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [client, token]);

  // A response for a prior user can never authorize the current user's UI.
  const owner = token && checked?.token === token && checked.allowed ? client : null;

  return {
    owner,
    checking: Boolean(token && checked?.token !== token),
    hasSession: session !== null,
    requestCode: async (email: string) => {
      const authClient = getOwnerCalendarClient();
      setClient(authClient);
      // Use a neutral response for existing and unknown addresses alike.
      const { error } = await authClient.auth.signInWithOtp({ email, options: { shouldCreateUser: false } });
      if (error && (!error.status || error.status >= 500 || error.status === 429)) {
        throw new Error("Calendar code temporarily unavailable");
      }
    },
    verifyCode: async (email: string, token: string) => {
      const authClient = getOwnerCalendarClient();
      setClient(authClient);
      const { error, data } = await authClient.auth.verifyOtp({ email, token, type: "email" });
      if (error || !data.session) throw new Error("Calendar sign-in failed");
    },
    signOut: async () => {
      if (!client) return;
      const { error } = await client.auth.signOut({ scope: "local" });
      if (error) throw new Error("Calendar sign-out failed");
      setSession(null);
      setChecked(null);
    },
  };
}
