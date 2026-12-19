import { lazy, Suspense, useCallback, useEffect, useRef } from "react";
import ErrorBoundary from "@/components/ErrorBoundary";
import type { FullscreenImageViewerProps } from "@/components/FullscreenImageViewer";
import { X } from "@/components/icons";
import { useLanguage } from "@/contexts/LanguageContext";

const FullscreenImageViewer = lazy(() => import("@/components/FullscreenImageViewer"));

export default function DeferredImageViewer(props: FullscreenImageViewerProps) {
  return (
    <ErrorBoundary fallback={<ViewerNotice {...props} failed />}>
      <Suspense fallback={<ViewerNotice {...props} />}>
        <FullscreenImageViewer {...props} />
      </Suspense>
    </ErrorBoundary>
  );
}

function ViewerNotice({
  onClose,
  returnFocusTo,
  failed = false,
}: Pick<FullscreenImageViewerProps, "onClose" | "returnFocusTo"> & { failed?: boolean }) {
  const { t } = useLanguage();
  const { closePhoto, loadingPhotoViewer, photoViewerUnavailable } = t.kit.detail;
  const notice = useRef<HTMLDivElement>(null);
  const close = useCallback(() => {
    if (notice.current?.contains(document.activeElement) && returnFocusTo?.isConnected) {
      returnFocusTo.focus({ preventScroll: true });
    }
    onClose();
  }, [onClose, returnFocusTo]);

  useEffect(() => {
    function dismiss(event: KeyboardEvent) {
      if (event.key === "Escape" && !event.defaultPrevented) close();
    }
    window.addEventListener("keydown", dismiss);
    return () => window.removeEventListener("keydown", dismiss);
  }, [close]);

  return (
    <div ref={notice} className="fixed inset-x-4 bottom-24 z-[100] mx-auto flex max-w-md items-center gap-3 rounded-xl bg-card px-4 py-2 text-card-foreground shadow-lg">
      <p className="flex-1" role={failed ? "alert" : "status"}>
        {failed ? photoViewerUnavailable : loadingPhotoViewer}
      </p>
      <button
        type="button"
        className="grid size-11 shrink-0 place-items-center rounded-full hover:bg-muted"
        aria-label={closePhoto}
        onClick={close}
      >
        <X className="size-5" aria-hidden="true" />
      </button>
    </div>
  );
}
