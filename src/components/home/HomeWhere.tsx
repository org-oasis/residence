import { useEffect, useRef, type CSSProperties } from "react";
import { inView } from "motion";
import { ArrowRight, Clock, MapPin } from "@/components/icons";
import { useLanguage } from "@/contexts/LanguageContext";
import { contactInfo, googleMapsUrl } from "@/data/appData";

/** Distances of the stops in km, in the order of t.landing.where.stops. */
const STOP_KM = [0, 0.7, 20, 100] as const;
/** Ruler height in the SVG's own units; the CSS draws it 26rem tall (416px at 16px). */
const RULER_UNITS = 416;
/** Length of the drawing of the whole ruler, in ms. */
const DRAW_MS = 1600;

/**
 * Where each stop sits on the ruler, on a log scale so 700 m and 100 km both
 * read: 0, about 0.3, about 0.77 and 1.
 */
function rulerPosition(km: number): number {
  const max = STOP_KM[STOP_KM.length - 1];
  return Math.log10(1 + km * 10) / Math.log10(1 + max * 10);
}

/**
 * Filfila on a ruler: the residence at the top, the beach, Skikda and
 * Constantine below at their distances. When the ruler first comes into view
 * anime.js (loaded only then) draws the line down and drops each stop as the
 * line reaches it. Without script or under reduced motion it is simply drawn.
 */
export default function HomeWhere() {
  const { t } = useLanguage();
  const w = t.landing.where;
  const rulerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ruler = rulerRef.current;
    if (!ruler) return;
    if (!window.matchMedia("(prefers-reduced-motion: no-preference)").matches) return;

    const line = ruler.querySelector<SVGPathElement>(".ruler__line");
    const dots = Array.from(ruler.querySelectorAll<SVGCircleElement>(".ruler__dot"));
    const stops = Array.from(ruler.querySelectorAll<HTMLElement>(".ruler__stop"));
    if (!line) return;

    // Only hide what is still below the fold: a reader already looking at
    // the ruler during hydration keeps it as it is.
    const box = ruler.getBoundingClientRect();
    if (box.top < window.innerHeight) return;
    line.style.opacity = "0";
    for (const el of [...dots, ...stops]) el.style.opacity = "0";

    let cancelled = false;
    let reveal: (() => void) | undefined;
    const stopWatching = inView(
      ruler,
      () => {
        stopWatching();
        void import("animejs").then(({ animate, svg }) => {
          if (cancelled) return;
          line.style.opacity = "";
          const [drawable] = svg.createDrawable(line);
          const ease = "inOut(2)";
          const shift = ruler.closest("[dir='rtl']") ? 10 : -10;
          const draws = [animate(drawable, { draw: ["0 0", "0 1"], duration: DRAW_MS, ease })];
          STOP_KM.forEach((km, i) => {
            const delay = rulerPosition(km) * DRAW_MS * 0.9;
            draws.push(
              animate(dots[i], { opacity: [0, 1], scale: [0, 1], duration: 520, delay, ease: "out(3)" }),
              animate(stops[i], { opacity: [0, 1], x: [shift, 0], duration: 700, delay: delay + 80, ease: "out(3)" }),
            );
          });
          reveal = () => draws.forEach((a) => a.complete());
        });
      },
      { amount: 0.4 },
    );

    return () => {
      cancelled = true;
      stopWatching();
      reveal?.();
      line.style.opacity = "";
      for (const el of [...dots, ...stops]) el.style.opacity = "";
    };
  }, []);

  return (
    <section className="home-section" aria-labelledby="where-title">
      <div className="container where__grid">
        <div>
          <h2 id="where-title" className="h-section">
            {w.title}
          </h2>
          <p className="lead" style={{ marginTop: "1rem" }}>
            {w.lead}
          </p>
          <div className="where__facts">
            <div className="where__fact">
              <MapPin aria-hidden="true" />
              <div>
                <span className="sr-only">{w.address} </span>
                <address>
                  {contactInfo.address.street}, {contactInfo.address.locality}, {contactInfo.address.region}
                </address>
              </div>
            </div>
            <p className="where__fact">
              <Clock aria-hidden="true" />
              <span>
                {w.arrival}
                <br />
                {w.departure}
              </span>
            </p>
          </div>
          <a
            href={googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-link draw-underline"
            style={{ marginTop: "1.5rem" }}
          >
            {w.openMap}
            <ArrowRight aria-hidden="true" />
          </a>
        </div>

        <figure ref={rulerRef} className="ruler" aria-label={w.rulerLabel}>
          <svg viewBox={`0 0 24 ${RULER_UNITS}`} aria-hidden="true" focusable="false">
            <path className="ruler__line" d={`M12 0 V${RULER_UNITS}`} />
            {STOP_KM.map((km, i) => (
              <circle
                key={km}
                className={i === 0 ? "ruler__dot ruler__dot--home" : "ruler__dot"}
                cx={12}
                cy={rulerPosition(km) * RULER_UNITS}
                r={i === 0 ? 9 : 7}
              />
            ))}
          </svg>
          <ul>
            {w.stops.map((stop, i) => (
              <li
                key={stop.label}
                className="ruler__stop"
                style={{ "--p": rulerPosition(STOP_KM[i]) } as CSSProperties}
              >
                <span className="ruler__dist">{stop.distance}</span>
                <span className="ruler__label">{stop.label}</span>
              </li>
            ))}
          </ul>
        </figure>
      </div>
    </section>
  );
}
