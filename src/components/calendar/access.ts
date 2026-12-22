/** What the server last said about a signed-in user's right to manage the calendar. */
export interface AccessCheck {
  userId: string;
  result: "allowed" | "denied" | "failed";
}

/**
 * Folds a new answer into the last one. A recheck that got no answer (network,
 * timeout) keeps the access the same user already had: the tools stay open, and
 * the database still judges every read and write on its own.
 */
export function nextAccess(previous: AccessCheck | null, next: AccessCheck): AccessCheck {
  const keepsAccess = next.result === "failed" && previous?.userId === next.userId && previous.result === "allowed";
  return keepsAccess ? previous : next;
}

/**
 * Whether a refused sign-in code means nobody can get one right now. Any other
 * refusal may depend on the address, and the form must not reveal which
 * addresses have an account: it answers those as if the code had been sent.
 */
export function isCodeServiceDown({ status, code }: { status?: number; code?: string }): boolean {
  return !status || status >= 500 || status === 429 || code === "email_provider_disabled";
}
