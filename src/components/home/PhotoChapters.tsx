import { Fragment, useEffect, useRef, useState, type ChangeEvent } from "react";
import { animate } from "motion/mini";
import { ResponsiveImage } from "@/components/ResponsiveImage";
import { useLanguage } from "@/contexts/LanguageContext";
import { MOTION } from "@/lib/motion-tokens";

const CHAPTER_PHOTOS = [
  "/assets/COMMON/05.avif",
  "/assets/COMMON/03.avif",
  "/assets/COMMON/02.avif",
  "/assets/2-F2/02.avif",
] as const;

function ChapterPhoto({ src, alt, unavailable, reuseHeroSource }: {
  src: string;
  alt: string;
  unavailable: string;
  reuseHeroSource: boolean;
}) {
  const [status, setStatus] = useState<"optimized" | "original" | "unavailable">(reuseHeroSource ? "original" : "optimized");

  return (
    <div className="chapters__frame">
      {status === "unavailable" ? (
        <span className="chapters__unavailable">{unavailable}</span>
      ) : (
        <>
          <span className="chapters__unavailable" aria-hidden="true">{alt}</span>
          <ResponsiveImage
            src={src}
            sizes="(min-width: 80rem) 800px, (min-width: 48rem) 63vw, calc(100vw - 2rem)"
            alt={alt}
            fetchPriority="low"
            originalOnly={status === "original"}
            onError={(event) => setStatus(status === "optimized" && event.currentTarget.srcset ? "original" : "unavailable")}
          />
        </>
      )}
      <div className="chapters__outgoing" aria-hidden="true" />
    </div>
  );
}

/**
 * The native radio group selects the scene even before React hydrates. Layer
 * the previous decoded photo on top while the replacement finishes loading.
 */
export default function PhotoChapters() {
  const { t, language } = useLanguage();
  const c = t.landing.chapters;
  const group = useRef<HTMLFieldSetElement>(null);
  const selected = useRef(0);
  const cancelTransition = useRef<(() => void) | undefined>(undefined);

  useEffect(() => () => cancelTransition.current?.(), []);

  function changeScene(event: ChangeEvent<HTMLInputElement>, index: number) {
    if (!event.currentTarget.checked) return;
    const previous = selected.current;
    selected.current = index;
    cancelTransition.current?.();

    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (preference.matches || navigator.hardwareConcurrency < 4) return;

    const scene = group.current?.querySelector(`#filfila-panel-${index}`);
    const oldPhoto = group.current?.querySelector<HTMLImageElement>(`#filfila-panel-${previous} img`);
    const newPhoto = scene?.querySelector("img");
    const overlay = scene?.querySelector<HTMLElement>(".chapters__outgoing");
    const caption = scene?.querySelector<HTMLElement>(".chapters__caption");
    if (!oldPhoto?.naturalWidth || !newPhoto || !overlay || !caption) return;

    const rightward = (index > previous) === (language !== "ar");
    const inset = rightward ? "inset(0% 100% 0% 0%)" : "inset(0% 0% 0% 100%)";
    const shift = rightward ? "12px" : "-12px";
    overlay.style.backgroundImage = `url(${JSON.stringify(oldPhoto.currentSrc)})`;

    let cancelled = false;
    let wipe: ReturnType<typeof animate> | undefined;
    let settle: ReturnType<typeof animate> | undefined;
    const deadline = window.setTimeout(cancel, 600);

    function cancel() {
      if (cancelled) return;
      cancelled = true;
      window.clearTimeout(deadline);
      preference.removeEventListener("change", cancel);
      wipe?.cancel();
      settle?.cancel();
      overlay!.style.removeProperty("background-image");
      overlay!.style.removeProperty("clip-path");
      caption!.style.removeProperty("opacity");
      caption!.style.removeProperty("transform");
    }

    preference.addEventListener("change", cancel);
    cancelTransition.current = cancel;

    void newPhoto.decode().then(() => {
      if (cancelled) return;
      window.clearTimeout(deadline);
      wipe = animate(overlay, { clipPath: ["inset(0%)", inset] }, {
        duration: MOTION.duration.scene,
        ease: MOTION.ease,
      });
      settle = animate(caption, { opacity: [0.72, 1], transform: [`translateX(${shift})`, "none"] }, {
        duration: MOTION.duration.normal,
        ease: MOTION.ease,
      });
      void wipe.then(cancel);
    }).catch(cancel);
  }

  return (
    <section className="chapters" aria-labelledby="chapters-title">
      <div className="container">
        <div className="chapters__head">
          <h2 id="chapters-title" className="h-section">{c.title}</h2>
          <p className="lead">{c.lead}</p>
        </div>
        <fieldset className="chapters__layout" ref={group}>
          <legend className="sr-only">{c.choose}</legend>
          {c.items.map((item, i) => (
            <Fragment key={i}>
              <input
                className="chapters__input sr-only"
                type="radio"
                name="filfila-scenes"
                id={`filfila-scene-${i}`}
                aria-controls={`filfila-panel-${i}`}
                defaultChecked={i === 0}
                onChange={(event) => changeScene(event, i)}
              />
              <label className="chapters__choice" htmlFor={`filfila-scene-${i}`}>{item.label}</label>
              <div id={`filfila-panel-${i}`} className="chapters__scene">
                <ChapterPhoto src={CHAPTER_PHOTOS[i]} alt={item.alt} unavailable={c.unavailable} reuseHeroSource={i === 0} />
                <div className="chapters__caption">
                  <h3 className="chapters__title">{item.title}</h3>
                  <p className="chapters__text">{item.text}</p>
                </div>
              </div>
            </Fragment>
          ))}
        </fieldset>
      </div>
    </section>
  );
}
