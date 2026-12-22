import { useEffect, useState } from "react";
import type { Session, SupabaseClient } from "@supabase/supabase-js";
import { getOwnerCalendarClient, hasStoredCalendarSession } from "@/services/supabase";
import { isCodeServiceDown, nextAccess, type AccessCheck } from "./access";

const TIMEOUT_MS = 12_000;

export function useAdminGate() {
  const [client, setClient] = useState<SupabaseClient | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [checked, setChecked] = useState<AccessCheck | null>(null);
  const [attempt, setAttempt] = useState(0);
  const token = session?.access_token;
  const userId = session?.user.id;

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

  // Asked again with every new token, but the answer belongs to the user: an
  // hourly token refresh must not close the booking the owner is editing.
  useEffect(() => {
    if (!client || !token || !userId) return;
    const controller = new AbortController();
    const settle = (result: AccessCheck["result"]) => {
      if (!controller.signal.aborted) setChecked((previous) => nextAccess(previous, { userId, result }));
    };
    const timer = setTimeout(() => {
      settle("failed");
      controller.abort();
    }, TIMEOUT_MS);
    // Do the RPC outside the auth listener, after the SDK has committed its session.
    void (async () => {
      try {
        const { data, error } = await client.rpc("calendar_is_admin").abortSignal(controller.signal);
        settle(error ? "failed" : data === true ? "allowed" : "denied");
      } catch {
        settle("failed");
      } finally {
        clearTimeout(timer);
      }
    })();
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [client, token, userId, attempt]);

  // A response for a prior user can never authorize the current user's UI.
  const current = userId !== undefined && checked?.userId === userId ? checked : null;

  return {
    owner: current?.result === "allowed" ? client : null,
    checking: userId !== undefined && current === null,
    /** The check got no answer: neither allowed nor denied. */
    checkFailed: current?.result === "failed",
    hasSession: session !== null,
    retryCheck: () => {
      setChecked(null);
      setAttempt((count) => count + 1);
    },
    requestCode: async (email: string) => {
      const authClient = getOwnerCalendarClient();
      setClient(authClient);
      const { error } = await authClient.auth.signInWithOtp({ email, options: { shouldCreateUser: false } });
      if (error && isCodeServiceDown(error)) {
        throw new Error(`Calendar code unavailable: ${error.code ?? error.message}`);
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
