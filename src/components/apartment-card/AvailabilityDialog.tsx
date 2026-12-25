import type { ReactNode } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Calendar, X } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";

export default function AvailabilityDialog({ children }: { children: ReactNode }) {
  const { t } = useLanguage();
  return (
    <Dialog.Root>
      <Dialog.Trigger asChild>
        <Button type="button" variant="outline" className="catalog-card__availability">
          <Calendar aria-hidden="true" />
          {t.apartments.availability}
        </Button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/80 oasis-dialog-overlay" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed left-[50%] top-[50%] z-50 grid translate-x-[-50%] translate-y-[-50%] gap-4 border bg-background shadow-lg sm:rounded-lg max-h-[90svh] w-[calc(100vw-1rem)] max-w-[420px] overflow-y-auto p-0 sm:w-fit sm:max-w-[95vw]"
        >
          <div className="flex flex-col space-y-1.5 text-center sm:text-start px-12 py-3">
            <Dialog.Title className="text-lg font-semibold leading-none tracking-tight text-center">
              {t.apartments.availability}
            </Dialog.Title>
          </div>
          <div className="px-2 pb-3 sm:px-4 sm:pb-4">{children}</div>
          <Dialog.Close className="absolute end-1.5 top-1.5 grid size-11 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring">
            <X className="h-5 w-5" aria-hidden="true" />
            <span className="sr-only">{t.a11y.close}</span>
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
