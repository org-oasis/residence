import { useRef, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { ChevronLeft, ChevronRight, X } from "@/components/icons";
import { fill, formatNumber } from "@/components/home/format";
import { usePhotoNavigation } from "@/components/kit/usePhotoNavigation";
import { useLanguage } from "@/contexts/LanguageContext";

export interface FullscreenImageViewerProps {
  images: readonly string[];
  currentIndex: number;
  isOpen: boolean;
  onClose: () => void;
  alt: string;
  imageAlt?: (index: number) => string;
  returnFocusTo?: HTMLElement;
}

export default function FullscreenImageViewer(props: FullscreenImageViewerProps) {
  if (!props.isOpen || props.images.length === 0) return null;
  return <OpenImageViewer {...props} />;
}

function OpenImageViewer({
  images,
  currentIndex,
  onClose,
  alt,
  imageAlt,
  returnFocusTo,
}: FullscreenImageViewerProps) {
  const { t, language } = useLanguage();
  const labels = t.kit.detail;
  const [selected, setSelected] = useState(currentIndex);
  const count = images.length;
  const index = Math.min(Math.max(selected, 0), count - 1);
  const opener = useRef(returnFocusTo ?? (typeof document === "undefined" ? null : document.activeElement));
  const photo = fill(labels.photo, {
    i: formatNumber(language, index + 1),
    n: formatNumber(language, count),
  });

  const go = (offset: -1 | 1) =>
    setSelected((current) => (Math.min(Math.max(current, 0), count - 1) + offset + count) % count);
  const navigation = usePhotoNavigation(go, language === "ar");

  return (
    <Dialog.Root open onOpenChange={(open) => { if (!open) onClose(); }}>
      <Dialog.Portal>
        <Dialog.Overlay className="image-viewer__overlay" />
        <Dialog.Content
          className="image-viewer"
          aria-modal="true"
          aria-describedby={undefined}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            if (opener.current instanceof HTMLElement && opener.current.isConnected) {
              opener.current.focus({ preventScroll: true });
            }
          }}
          {...(count > 1 ? navigation : undefined)}
        >
          <Dialog.Title className="sr-only">{alt}</Dialog.Title>
          <Dialog.Close className="image-viewer__button image-viewer__close" aria-label={labels.closePhoto}>
            <X aria-hidden="true" />
          </Dialog.Close>
          <FullscreenPhoto
            key={images[index]}
            src={images[index]}
            alt={imageAlt?.(index) ?? `${alt}, ${photo}`}
            unavailable={labels.photoUnavailable}
          />
          <div className="image-viewer__controls">
            {count > 1 && (
              <button type="button" className="image-viewer__button image-viewer__prev" onClick={() => go(-1)} aria-label={labels.prevPhoto}>
                <ChevronLeft aria-hidden="true" />
              </button>
            )}
            <span className="image-viewer__count" aria-live="polite">{photo}</span>
            {count > 1 && (
              <button type="button" className="image-viewer__button image-viewer__next" onClick={() => go(1)} aria-label={labels.nextPhoto}>
                <ChevronRight aria-hidden="true" />
              </button>
            )}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function FullscreenPhoto({ src, alt, unavailable }: { src: string; alt: string; unavailable: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return <output className="grid place-items-center p-4 text-center">{unavailable}</output>;
  }
  return (
    <img
      className="image-viewer__photo"
      src={src}
      alt={alt}
      draggable={false}
      decoding="async"
      onError={() => setFailed(true)}
    />
  );
}
