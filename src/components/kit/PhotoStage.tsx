import { useState } from "react";
import { ChevronLeft, ChevronRight, Maximize2 } from "@/components/icons";
import { fill, formatNumber } from "@/components/home/format";
import { useLanguage } from "@/contexts/LanguageContext";
import DeferredImageViewer from "./DeferredImageViewer";
import ResponsivePhoto from "./ResponsivePhoto";
import { usePhotoNavigation } from "./usePhotoNavigation";

interface PhotoStageProps {
  images: readonly string[];
  alt: string;
  /** View-transition name shared with the apartment's card photo. */
  transitionName?: string;
  labels: { photo: string; prev: string; next: string; fullscreen: string };
}

export default function PhotoStage(props: PhotoStageProps) {
  if (props.images.length === 0) return null;
  // Apartment swatches reuse the route, but each apartment starts a new album.
  return <PhotoAlbum key={props.images.join("\n")} {...props} />;
}

function PhotoAlbum({ images, alt, transitionName, labels }: PhotoStageProps) {
  const { t, language } = useLanguage();
  const [stage, setStage] = useState({
    requested: 0,
    visible: 0,
    ready: new Set([0]),
    unavailable: new Set<number>(),
  });
  const [viewer, setViewer] = useState<{ index: number; trigger: HTMLButtonElement } | null>(null);
  const count = images.length;

  const go = (offset: -1 | 1) => {
    setStage((current) => {
      const requested = (current.requested + offset + count) % count;
      return {
        ...current,
        requested,
        visible: current.ready.has(requested) ? requested : current.visible,
      };
    });
  };

  const reveal = (i: number) => {
    setStage((current) => {
      if (current.ready.has(i) && !current.unavailable.has(i)) return current;
      return {
        ...current,
        ready: new Set([...current.ready, i]),
        unavailable: new Set([...current.unavailable].filter((j) => j !== i)),
        visible: i === current.requested ? i : current.visible,
      };
    });
  };

  const navigation = usePhotoNavigation(go, language === "ar");
  const photoLabel = (i: number) => fill(labels.photo, {
    i: formatNumber(language, i + 1),
    n: formatNumber(language, count),
  });

  return (
    <>
      <div
        className="stage"
        style={transitionName ? { viewTransitionName: transitionName } : undefined}
        role="group"
        aria-label={alt}
        {...(count > 1 ? navigation : undefined)}
      >
        {images.map((src, i) => {
          if (!stage.ready.has(i) && i !== stage.requested) return null;
          const visible = i === stage.visible;
          return (
            <ResponsivePhoto
              key={src}
              className="stage__img"
              data-on={visible ? "" : undefined}
              src={src}
              sizes="(max-width: 64rem) calc(100vw - 2rem), (max-width: 1400px) 54vw, 760px"
              alt={visible ? `${alt}, ${photoLabel(i)}` : ""}
              aria-hidden={visible ? undefined : true}
              fetchPriority={i === 0 ? "high" : undefined}
              loading="eager"
              draggable={false}
              onLoad={() => reveal(i)}
              onError={() => setStage((current) => ({
                ...current,
                unavailable: new Set([...current.unavailable, i]),
              }))}
            />
          );
        })}
        <span className="stage__shade" aria-hidden="true" />
        {stage.unavailable.has(stage.requested) && (
          <output className="stage__status glass">{t.kit.detail.photoUnavailable}</output>
        )}

        {count > 1 && (
          <>
            <button type="button" className="stage__nav stage__nav--prev glass" onClick={() => go(-1)} aria-label={labels.prev}>
              <ChevronLeft aria-hidden="true" />
            </button>
            <button type="button" className="stage__nav stage__nav--next glass" onClick={() => go(1)} aria-label={labels.next}>
              <ChevronRight aria-hidden="true" />
            </button>
          </>
        )}

        <div className="stage__foot">
          <span className="stage__count glass" aria-live="polite">{photoLabel(stage.visible)}</span>
          <span className="stage__dots" aria-hidden="true">
            {images.map((src, i) => (
              <span key={src} data-on={i === stage.visible ? "" : undefined} />
            ))}
          </span>
          <button
            type="button"
            className="stage__full glass"
            aria-haspopup="dialog"
            onClick={(event) => setViewer({ index: stage.visible, trigger: event.currentTarget })}
          >
            <Maximize2 aria-hidden="true" />
            <span className="stage__full-text">{labels.fullscreen}</span>
          </button>
        </div>
      </div>

      {viewer && (
        <DeferredImageViewer
          images={images}
          alt={alt}
          currentIndex={viewer.index}
          isOpen
          returnFocusTo={viewer.trigger}
          onClose={() => setViewer(null)}
        />
      )}
    </>
  );
}
