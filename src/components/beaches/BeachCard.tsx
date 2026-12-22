import type { CSSProperties } from "react";
import { Link } from "react-router";
import { ArrowRight } from "@/components/icons";
import { ResponsiveImage } from "@/components/ResponsiveImage";
import { useLanguage } from "@/contexts/LanguageContext";
import { beachAnchor, beachReach, type Beach } from "@/data/beaches";
import { useLocalizedHref } from "@/lib/i18n";
import { formatKm } from "./km";
import { useBeachCopy } from "./useBeachCopy";
import BeachScene from "./BeachScene";
import RoadLine from "./RoadLine";

/** "1,4 km" in French, "1.4 km" in English, "1.4 كم" in Arabic. */
interface BeachCardProps {
  beach: Beach;
  /** Position in its row, for the stagger of the reveal. */
  index: number;
  /** The card's heading level follows the section around it. */
  heading: "h3" | "h4";
  photoAlt?: string;
}

/**
 * One beach: its picture (a photograph where the site has one, otherwise the
 * beach drawn in the logo's colours), its name, how far it is by road, a
 * meter of that distance, and the road as the owner describes it.
 */
export default function BeachCard({ beach, index, heading: Heading, photoAlt }: BeachCardProps) {
  const { language } = useLanguage();
  const loc = useLocalizedHref();
  const b = useBeachCopy();
  const km = formatKm(language, beach.km, b.km);

  return (
    <li style={{ "--i": index } as CSSProperties}>
      <article id={beachAnchor(beach.id)} className="beach" data-kind={beach.kind}>
        <div className="beach__visual">
          {beach.photo ? (
            <ResponsiveImage
              src={beach.photo}
              alt={photoAlt ?? ""}
              sizes="(max-width: 40rem) 100vw, (max-width: 80rem) 50vw, 25vw"
              loading="lazy"
            />
          ) : (
            <BeachScene glyph={beach.glyph} variant={index} />
          )}
          <span className="beach__kind">{b.kind[beach.kind]}</span>
        </div>
        <div className="beach__body">
          <Heading className="beach__name">{b.items[beach.id]}</Heading>
          <p className="beach__distance">
            <strong>{km}</strong>
            <span>{b.via[beach.side]}</span>
          </p>
          <span className="beach__meter" style={{ "--reach": beachReach(beach.km) } as CSSProperties} aria-hidden="true">
            <span />
          </span>
          <div className="beach__road">
            <RoadLine road={beach.road} kind={beach.kind} />
            <p>{b.road[beach.road]}</p>
          </div>
          {beach.extras.length > 0 && (
            <ul className="beach__extras">
              {beach.extras.map((extra) => (
                <li key={extra}>{b.extras[extra]}</li>
              ))}
            </ul>
          )}
          {beach.guide && (
            <Link viewTransition to={loc(`/blog/${beach.guide}`)} className="text-link draw-underline beach__guide">
              {b.readGuide}
              <ArrowRight aria-hidden="true" />
            </Link>
          )}
        </div>
      </article>
    </li>
  );
}
