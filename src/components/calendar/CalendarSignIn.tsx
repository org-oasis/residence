import { useId, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import type { useAdminGate } from "./useAdminGate";

type CalendarAccess = ReturnType<typeof useAdminGate>;

export function CalendarSignIn({ access }: { access: CalendarAccess }) {
  const { t } = useLanguage();
  const copy = t.apartments.calendar;
  const inputId = useId();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<"signInFailed" | "signOutFailed" | null>(null);
  const submitting = useRef(false);

  const perform = async (operation: () => Promise<void>, failure: NonNullable<typeof error>) => {
    if (submitting.current) return;
    submitting.current = true;
    setBusy(true);
    setError(null);
    try {
      await operation();
    } catch {
      setError(failure);
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void perform(async () => {
      if (!sent) {
        await access.requestCode(email.trim());
        setSent(true);
        return;
      }
      await access.verifyCode(email.trim(), code);
      setCode("");
    }, "signInFailed");
  };

  if (access.hasSession || access.checking) {
    return (
      <div className="mt-4 text-center text-sm">
        {error && <p role="alert">{copy[error]}</p>}
        {access.checking && <p role="status">{t.apartments.loadingData}</p>}
        {!access.owner && !access.checking && <p role="status">{copy.accessDenied}</p>}
        <Button type="button" variant="outline" size="sm" disabled={busy} onClick={() => {
          void perform(async () => {
            await access.signOut();
            setSent(false);
            setEmail("");
          }, "signOutFailed");
        }}>
          {copy.signOut}
        </Button>
      </div>
    );
  }

  return (
    <details className="mt-4 w-full max-w-sm text-sm">
      <summary className="cursor-pointer text-primary">{copy.manageCalendar}</summary>
      <form className="mt-3 space-y-3" onSubmit={handleSubmit}>
        {sent && <p role="status">{copy.codeSent}</p>}
        <div className="space-y-1">
          <label htmlFor={inputId} className="block font-medium">{sent ? copy.code : copy.email}</label>
          {sent ? (
            <input key="code" id={inputId} type="text" inputMode="numeric" autoComplete="one-time-code"
              dir="ltr" pattern="[0-9]{8}" maxLength={8} required disabled={busy} value={code}
              onChange={(event) => {
                const digits = event.target.value.replace(/[٠-٩۰-۹]/g, (digit) => String(digit.charCodeAt(0) & 15));
                setCode(digits.replace(/\D/g, "").slice(0, 8));
              }}
              className="w-full rounded-md border border-border bg-background p-2 text-base" />
          ) : (
            <input key="email" id={inputId} type="email" autoComplete="email" dir="ltr"
              maxLength={254} required disabled={busy} value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="w-full rounded-md border border-border bg-background p-2 text-base" />
          )}
        </div>
        {error && <p role="alert">{copy[error]}</p>}
        <div className="flex flex-wrap gap-2">
          <Button type="submit" size="sm" disabled={busy}>{sent ? copy.signIn : copy.sendCode}</Button>
          {sent && <Button type="button" size="sm" variant="outline" disabled={busy} onClick={() => {
            setCode("");
            setSent(false);
            setError(null);
          }}>{copy.useAnotherEmail}</Button>}
        </div>
      </form>
    </details>
  );
}
