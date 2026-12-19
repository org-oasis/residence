import { useEffect, useRef, type CSSProperties } from "react";
import { ArrowRight, Clock, MapPin } from "@/components/icons";
import { useLanguage } from "@/contexts/LanguageContext";
import { contactInfo, googleMapsUrl } from "@/data/appData";

/** Distances of the stops in km, in the order of t.landing.where.stops. */
const STOP_KM = [0, 0.7, 20, 100] as const;
/** Ruler height in the SVG's own units; the CSS draws it 26rem tall (416px at 16px). */
const RULER_UNITS = 416;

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
 * Constantine below at their distances. CSS draws the ruler once it enters
 * view. The complete ruler is also in the page before hydration.
 */
export default function HomeWhere() {
  const { t } = useLanguage();
  const w = t.landing.where;
  const rulerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const ruler = rulerRef.current;
    if (!ruler || typeof IntersectionObserver === "undefined") return;
    const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
    if (!motion.matches) return;

    // Keep the ruler steady when a reader reaches it before hydration.
    if (ruler.getBoundingClientRect().top < window.innerHeight) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio < 0.15) return;
      observer.disconnect();
      if (motion.matches) ruler.dataset.draw = "";
    }, { threshold: 0.15 });
    observer.observe(ruler);
    return () => observer.disconnect();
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
            <path className="ruler__line" d={`M12 0 V${RULER_UNITS}`} pathLength={1} />
            {STOP_KM.map((km, i) => (
              <circle
                key={km}
                className={i === 0 ? "ruler__dot ruler__dot--home" : "ruler__dot"}
                cx={12}
                cy={rulerPosition(km) * RULER_UNITS}
                r={i === 0 ? 9 : 7}
                style={{ "--p": rulerPosition(km) } as CSSProperties}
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
