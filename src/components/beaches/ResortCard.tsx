import type { CSSProperties } from "react";
import { Link } from "react-router";
import { ArrowRight } from "@/components/icons";
import { useLanguage } from "@/contexts/LanguageContext";
import { beachAnchor, beachReach, resortAnchor, type Resort } from "@/data/beaches";
import { useLocalizedHref } from "@/lib/i18n";
import { formatKm } from "./km";
import { useBeachCopy } from "./useBeachCopy";
import BeachScene from "./BeachScene";

interface ResortCardProps {
  resort: Resort;
  /** Position in its row, for the stagger of the reveal. */
  index: number;
}

/** Scene variants that keep the sun clear of the drawn hotel and slides. */
const VARIANTS = [0, 2] as const;

/**
 * One resort: its hotel or water park drawn in the logo's colours, its name
 * and what it offers, how far it is, and links to its own beach card
 * and, where there is one, its guide.
 */
export default function ResortCard({ resort, index }: ResortCardProps) {
  const { language } = useLanguage();
  const loc = useLocalizedHref();
  const b = useBeachCopy();
  const item = b.resorts.items[resort.id];

  return (
    <li style={{ "--i": index } as CSSProperties}>
      <article id={resortAnchor(resort.id)} className="beach" data-kind="resort">
        <div className="beach__visual">
          <BeachScene glyph={resort.glyph} variant={VARIANTS[index % VARIANTS.length]} />
          <span className="beach__kind">{b.resorts.kind}</span>
        </div>
        <div className="beach__body">
          <div>
            <h3 className="beach__name">{item.name}</h3>
            <p className="beach__detail">{item.detail}</p>
          </div>
          <p className="beach__distance">
            <strong>{formatKm(language, resort.km, b)}</strong>
            <span>{b.via[resort.travel][resort.side]}</span>
          </p>
          <span className="beach__meter" style={{ "--reach": beachReach(resort.km) } as CSSProperties} aria-hidden="true">
            <span />
          </span>
          <ul className="beach__extras">
            {resort.features.map((feature) => (
              <li key={feature}>{b.resorts.features[feature]}</li>
            ))}
          </ul>
          <p className="beach__links">
            <a href={`#${beachAnchor(resort.beach)}`} className="text-link draw-underline">
              {b.resorts.toBeach}
              <ArrowRight aria-hidden="true" />
            </a>
            {resort.guide && (
              <Link viewTransition to={loc(`/blog/${resort.guide}`)} className="text-link draw-underline">
                {b.readGuide}
                <ArrowRight aria-hidden="true" />
              </Link>
            )}
          </p>
        </div>
      </article>
    </li>
  );
}
