import type { CSSProperties } from "react";
import { ResponsiveImage } from "@/components/ResponsiveImage";
import { useLanguage } from "@/contexts/LanguageContext";

/** The chapters' photographs, in the order of the copy (t.landing.chapters.items). */
const CHAPTER_PHOTOS = [
  "/assets/COMMON/05.avif",
  "/assets/COMMON/03.avif",
  "/assets/COMMON/02.avif",
  "/assets/2-F2/02.avif",
] as const;

/**
 * The story starts as a readable list. On larger screens that support CSS
 * view timelines, the photographs and captions follow the scroll position.
 */
export default function PhotoChapters() {
  const { t } = useLanguage();
  const c = t.landing.chapters;

  return (
    <section
      className="chapters"
      style={{ "--chapter-transitions": c.items.length - 1 } as CSSProperties}
      aria-labelledby="chapters-title"
    >
      <div className="chapters__sticky">
        <div className="container chapters__head">
          <h2 id="chapters-title" className="h-section">
            {c.title}
          </h2>
          <p className="lead">{c.lead}</p>
        </div>
        <div className="container chapters__stage">
          <ol className="chapters__list">
            {c.items.map((item, i) => {
              return (
                <li key={item.title} className="chapters__item" style={{ "--chapter-index": i } as CSSProperties}>
                  <div className="chapters__frame">
                    <ResponsiveImage
                      src={CHAPTER_PHOTOS[i]}
                      sizes="(min-width: 80rem) 1200px, calc(100vw - 2rem)"
                      alt={item.alt}
                    />
                  </div>
                  <div className="chapters__panel">
                    <span className="chapters__num" aria-hidden="true">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <h3 className="chapters__title">{item.title}</h3>
                    <p className="chapters__text">{item.text}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
