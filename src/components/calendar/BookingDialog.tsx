import { useRef, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import type { Booking } from "./types";
import { formatBookingRange } from "./utils";

type Mode = "create" | "edit";

interface BookingDialogProps {
  open: boolean;
  mode: Mode;
  booking?: Booking | null;
  rangeSummary?: string;
  onClose: () => void;
  onSubmit: (note: string) => Promise<void>;
  onDelete?: () => Promise<void>;
}

export function BookingDialog({
  open,
  mode,
  booking,
  rangeSummary,
  onClose,
  onSubmit,
  onDelete,
}: BookingDialogProps) {
  const { t, language } = useLanguage();
  const [note, setNote] = useState(booking?.note ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<"saveFailed" | "deleteFailed" | null>(null);
  const submitting = useRef(false);

  const localeCode = language === "fr" ? "fr-FR" : language === "ar" ? "ar-EG" : "en-US";
  const displayedRange =
    mode === "edit" && booking
      ? formatBookingRange(booking, localeCode)
      : rangeSummary ?? "";

  const submit = async (operation: () => Promise<void>, failure: NonNullable<typeof error>) => {
    if (submitting.current) return;
    submitting.current = true;
    setBusy(true);
    setError(null);
    try {
      await operation();
      onClose();
    } catch {
      setError(failure);
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  };

  const handleDelete = () => {
    if (!onDelete || submitting.current || !window.confirm(t.apartments.calendar.deleteConfirm)) return;
    void submit(onDelete, "deleteFailed");
  };

  return (
    <Dialog open={open} onOpenChange={(next) => { if (!next && !submitting.current) onClose(); }}>
      <DialogContent className="max-w-md" closeLabel={t.a11y.close}>
        <DialogHeader>
          <DialogTitle>
            {mode === "edit" ? t.apartments.calendar.editBooking : t.apartments.calendar.addBooking}
          </DialogTitle>
          <DialogDescription>{displayedRange}</DialogDescription>
        </DialogHeader>
        <div className="space-y-2">
          <label htmlFor="booking-note" className="text-sm font-medium">
            {t.apartments.calendar.noteLabel}
          </label>
          <textarea
            id="booking-note"
            className="w-full border border-border rounded-md p-2 text-sm bg-background text-foreground min-h-[80px] focus:outline-none focus:ring-2 focus:ring-primary"
            placeholder={t.apartments.calendar.notePlaceholder}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            disabled={busy}
            maxLength={200}
          />
          <p className="text-xs text-muted-foreground">
            {t.apartments.calendar.noteHelp}
          </p>
        </div>
        {error && <p role="alert" className="text-sm text-destructive">{t.apartments.calendar[error]}</p>}
        <DialogFooter className="flex-row justify-between sm:justify-between">
          <div>
            {mode === "edit" && onDelete && (
              <Button variant="destructive" onClick={handleDelete} disabled={busy}>
                {t.apartments.calendar.deleteBooking}
              </Button>
            )}
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={onClose} disabled={busy}>
              {t.apartments.calendar.cancel}
            </Button>
            <Button onClick={() => { void submit(() => onSubmit(note), "saveFailed"); }} disabled={busy}>
              {t.apartments.calendar.save}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
