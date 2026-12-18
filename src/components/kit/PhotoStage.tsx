import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Maximize2 } from "@/components/icons";
import FullscreenImageViewer from "@/components/FullscreenImageViewer";
import { fill } from "@/components/home/format";

interface PhotoStageProps {
  images: readonly string[];
  alt: string;
  /** View-transition name, so the photo clicked in a list flies into this stage. */
  transitionName?: string;
  labels: { photo: string; prev: string; next: string; fullscreen: string };
}

/** A swipe shorter than this is a tap, not a turn. */
const SWIPE_PX = 40;

function variants(src: string) {
  const base = src.replace(/\.avif$/, "");
  return `${base}-768w.avif 768w, ${src} 1000w`;
}

/**
 * The apartment's photographs at full size, one at a time and crossfaded,
 * like a product turned in the hand: arrows, swipe, dots and a full-screen
 * view. Only the photographs already asked for are in the page (the first,
 * then each one as it is reached, plus the next), so the hero loads one image.
 */
export default function PhotoStage({ images, alt, transitionName, labels }: PhotoStageProps) {
  const [index, setIndex] = useState(0);
  const [loaded, setLoaded] = useState<ReadonlySet<number>>(() => new Set([0]));
  const [fullscreen, setFullscreen] = useState(false);
  const swipeFrom = useRef<number | null>(null);
  const count = images.length;

  const go = (to: number) => {
    const next = (to + count) % count;
    setIndex(next);
    setLoaded((seen) => new Set([...seen, next, (next + 1) % count]));
  };

  // Once the first photograph is up, fetch the second so the first turn is instant.
  useEffect(() => {
    const id = window.setTimeout(() => setLoaded((seen) => new Set([...seen, 1 % count])), 1200);
    return () => window.clearTimeout(id);
  }, [count]);

  return (
    <>
      <div
        className="stage"
        style={transitionName ? { viewTransitionName: transitionName } : undefined}
        onPointerDown={(e) => {
          swipeFrom.current = e.clientX;
        }}
        onPointerCancel={() => {
          swipeFrom.current = null;
        }}
        onPointerUp={(e) => {
          if (swipeFrom.current === null) return;
          const dx = e.clientX - swipeFrom.current;
          swipeFrom.current = null;
          if (Math.abs(dx) < SWIPE_PX) return;
          const rtl = document.documentElement.dir === "rtl";
          go(index + ((dx < 0) !== rtl ? 1 : -1));
        }}
      >
        {images.map((src, i) =>
          loaded.has(i) ? (
            <img
              key={src}
              className="stage__img"
              data-on={i === index ? "" : undefined}
              src={src}
              srcSet={variants(src)}
              sizes="(max-width: 64rem) 100vw, 58vw"
              alt={i === index ? `${alt}, ${fill(labels.photo, { i: i + 1, n: count })}` : ""}
              aria-hidden={i === index ? undefined : true}
              width={1000}
              height={750}
              fetchPriority={i === 0 ? "high" : undefined}
              loading={i === 0 ? "eager" : "lazy"}
              decoding="async"
              draggable={false}
            />
          ) : null,
        )}
        <span className="stage__shade" aria-hidden="true" />

        {count > 1 && (
          <>
            <button type="button" className="stage__nav stage__nav--prev glass" onClick={() => go(index - 1)} aria-label={labels.prev}>
              <ChevronLeft aria-hidden="true" />
            </button>
            <button type="button" className="stage__nav stage__nav--next glass" onClick={() => go(index + 1)} aria-label={labels.next}>
              <ChevronRight aria-hidden="true" />
            </button>
          </>
        )}

        <div className="stage__foot">
          <span className="stage__count glass" aria-live="polite">
            {fill(labels.photo, { i: index + 1, n: count })}
          </span>
          <span className="stage__dots" aria-hidden="true">
            {images.map((src, i) => (
              <span key={src} data-on={i === index ? "" : undefined} />
            ))}
          </span>
          <button type="button" className="stage__full glass" onClick={() => setFullscreen(true)}>
            <Maximize2 aria-hidden="true" />
            <span className="stage__full-text">{labels.fullscreen}</span>
          </button>
        </div>
      </div>

      {fullscreen && (
        <FullscreenImageViewer
          images={[...images]}
          alt={alt}
          currentIndex={index}
          isOpen={fullscreen}
          onClose={() => setFullscreen(false)}
        />
      )}
    </>
  );
}
