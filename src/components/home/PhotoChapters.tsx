import { useEffect, useRef, type CSSProperties } from "react";
import { scroll } from "motion";
// The WAAPI-only animate: a fraction of the full engine's weight, and every
// animation here is plain keyframes the browser can run on its own.
import { animate } from "motion/mini";
import { useLanguage } from "@/contexts/LanguageContext";

/** The chapters' photographs, in the order of the copy (t.landing.chapters.items). */
const CHAPTER_PHOTOS = [
  { src: "/assets/COMMON/05.avif", width: 1000, height: 563 },
  { src: "/assets/COMMON/03.avif", width: 1000, height: 562 },
  { src: "/assets/COMMON/02.avif", width: 1000, height: 563 },
  { src: "/assets/2-F2/02.avif", width: 1000, height: 750 },
] as const;

/** Same condition as the live block in motion.css, minus scripting (we are the script). */
const LIVE_QUERY = "(prefers-reduced-motion: no-preference) and (min-height: 600px)";
/** Share of a chapter's scroll spent uncovering its photograph. */
const UNCOVER = 0.8;
/** Share of a chapter's scroll its panel takes to fade in or out. */
const FADE = 0.2;

type Keyframes = { values: (number | string)[]; times: number[] };

/** One chapter panel: hidden, then shown while its photograph is on top. */
function panelKeyframes(i: number, n: number): Keyframes {
  const seg = 1 / (n - 1);
  const inStart = (i - 1) * seg + (UNCOVER - FADE) * seg;
  const inEnd = (i - 1) * seg + UNCOVER * seg;
  const outStart = i * seg;
  const outEnd = i * seg + FADE * seg;
  if (i === 0) return { values: [1, 1, 0, 0], times: [0, outStart, outEnd, 1] };
  if (i === n - 1) return { values: [0, 0, 1, 1], times: [0, inStart, inEnd, 1] };
  return { values: [0, 0, 1, 1, 0, 0], times: [0, inStart, inEnd, outStart, outEnd, 1] };
}

/**
 * "A day in Filfila": a pinned story in four photographs. The section holds
 * the screen while each photograph is uncovered from its foot over the last,
 * settling from a slight zoom, and the panel at the lower corner changes to
 * that chapter. All of it is bound to the scroll through Motion's scroll(),
 * so it runs back on the way up and never plays by itself.
 *
 * Without script, under reduced motion or on a short screen, the chapters
 * simply sit stacked (motion.css), and this effect never runs.
 */
export default function PhotoChapters() {
  const { t } = useLanguage();
  const c = t.landing.chapters;
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const live = window.matchMedia(LIVE_QUERY);
    let stops: VoidFunction[] = [];

    const teardown = () => {
      stops.forEach((stop) => stop());
      stops = [];
    };

    const setup = () => {
      teardown();
      if (!live.matches) return;
      const items = Array.from(section.querySelectorAll<HTMLElement>(".chapters__item"));
      const n = items.length;
      const seg = 1 / (n - 1);
      const bind = (target: Element, keyframes: Record<string, (number | string)[]>, times: number[]) =>
        stops.push(
          scroll(animate(target, keyframes, { times, ease: "linear" }), {
            target: section,
            offset: ["start start", "end end"],
          }),
        );

      items.forEach((item, i) => {
        const frame = item.querySelector(".chapters__frame");
        const img = item.querySelector("img");
        const panel = item.querySelector(".chapters__panel");
        if (i > 0 && frame && img) {
          const from = (i - 1) * seg;
          const to = from + UNCOVER * seg;
          const times = [0, from, to, 1];
          bind(frame, { clipPath: ["inset(100% 0% 0% 0%)", "inset(100% 0% 0% 0%)", "inset(0% 0% 0% 0%)", "inset(0% 0% 0% 0%)"] }, times);
          bind(img, { transform: ["scale(1.12)", "scale(1.12)", "scale(1)", "scale(1)"] }, times);
        }
        if (panel) {
          const { values, times } = panelKeyframes(i, n);
          bind(
            panel,
            { opacity: values, transform: values.map((v) => (v === 1 ? "none" : "translateY(14px)")) },
            times,
          );
        }
      });
    };

    setup();
    live.addEventListener("change", setup);
    return () => {
      live.removeEventListener("change", setup);
      teardown();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className="chapters"
      style={{ "--n": c.items.length } as CSSProperties}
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
              const photo = CHAPTER_PHOTOS[i];
              return (
                <li key={item.title} className="chapters__item">
                  <div className="chapters__frame">
                    <img
                      src={photo.src}
                      srcSet={`${photo.src.replace(".avif", "-768w.avif")} 768w, ${photo.src} 1000w`}
                      sizes="(min-width: 80rem) 1200px, 100vw"
                      alt={item.alt}
                      width={photo.width}
                      height={photo.height}
                      loading="lazy"
                      decoding="async"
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
