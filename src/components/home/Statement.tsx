import { Fragment, useEffect, useRef } from "react";
import { scroll } from "motion";
// The WAAPI-only animate: a fraction of the full engine's weight, and every
// animation here is plain keyframes the browser can run on its own.
import { animate } from "motion/mini";
import { useLanguage } from "@/contexts/LanguageContext";

/**
 * Opacity of a word not yet read: the lowest that keeps 3:1 on the cream
 * ground at this size (large text), for the ink and for the accent words.
 * Must match .wh-word in motion.css.
 */
const UNREAD = 0.52;
const UNREAD_STRONG = 0.68;

/**
 * The seller's argument in one sentence, set large. Word by word it turns to
 * full ink as the reader scrolls it through the middle of the screen, and
 * runs back on the way up. Each word owns a slice of one scroll timeline, so
 * Motion can hand the whole thing to the browser's ScrollTimeline.
 *
 * The prerendered HTML is in full ink; half ink is applied in CSS only when
 * scripting runs and motion is welcome (motion.css, .wh-word).
 */
export default function Statement() {
  const { t } = useLanguage();
  const textRef = useRef<HTMLParagraphElement>(null);
  const parts = t.landing.statement;

  useEffect(() => {
    const text = textRef.current;
    if (!text) return;
    if (!window.matchMedia("(prefers-reduced-motion: no-preference)").matches) return;

    const words = Array.from(text.querySelectorAll<HTMLElement>(".wh-word"));
    const n = words.length;
    const stops = words.map((word, i) => {
      const start = i / n;
      const end = (i + 1) / n;
      const unread = word.classList.contains("wh-word--strong") ? UNREAD_STRONG : UNREAD;
      const animation = animate(
        word,
        { opacity: [unread, unread, 1, 1] },
        { times: [0, start, end, 1], ease: "linear" },
      );
      return scroll(animation, { target: text, offset: ["start 0.78", "end 0.5"] });
    });
    return () => stops.forEach((stop) => stop());
  }, [parts]);

  return (
    <section className="statement">
      <div className="container">
        <p ref={textRef} className="statement__text">
          {parts.map((part, p) =>
            part.text.split(" ").map((word, w) => (
              <Fragment key={`${p}-${w}`}>
                <span className={part.strong ? "wh-word wh-word--strong" : "wh-word"}>
                  {word}
                </span>{" "}
              </Fragment>
            )),
          )}
        </p>
      </div>
    </section>
  );
}
