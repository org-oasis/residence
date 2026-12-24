import type { CSSProperties } from "react";
import { Link } from "react-router";
import { ArrowRight } from "@/components/icons";
import PlacePhoto from "@/components/kit/PlacePhoto";
import { useLanguage } from "@/contexts/LanguageContext";
import { sightAnchor, type Sight } from "@/data/sights";
import { useLocalizedHref } from "@/lib/i18n";
import { formatKm } from "./km";
import { useBeachCopy } from "./useBeachCopy";

interface SightCardProps {
  sight: Sight;
  /** Position in its row, for the stagger of the reveal. */
  index: number;
}

/** One place to see: its photograph, what it is, how far it is where that is known, and its guide. */
export default function SightCard({ sight, index }: SightCardProps) {
  const { language } = useLanguage();
  const loc = useLocalizedHref();
  const b = useBeachCopy();
  const item = b.sights.items[sight.id];

  return (
    <li style={{ "--i": index } as CSSProperties}>
      <article id={sightAnchor(sight.id)} className="beach" data-kind="sight">
        <div className="beach__visual">
          <PlacePhoto id={sight.photo} sizes="(max-width: 40rem) 100vw, (max-width: 80rem) 50vw, 25vw" />
          <span className="beach__kind">{b.sights.kind[sight.kind]}</span>
        </div>
        <div className="beach__body">
          <h3 className="beach__name">{item.name}</h3>
          {sight.km !== undefined && (
            <p className="beach__distance">
              <strong>{formatKm(language, sight.km, b)}</strong>
              <span>{item.trip}</span>
            </p>
          )}
          <p className="beach__text">{item.text}</p>
          {sight.guide && (
            <Link viewTransition to={loc(`/blog/${sight.guide}`)} className="text-link draw-underline beach__guide">
              {b.readGuide}
              <ArrowRight aria-hidden="true" />
            </Link>
          )}
        </div>
      </article>
    </li>
  );
}
