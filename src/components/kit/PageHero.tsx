import type { CSSProperties, ReactNode } from "react";
import { Link } from "react-router";
import { ResponsiveImage } from "@/components/ResponsiveImage";

interface LinkedChip {
  label: string;
  to: string;
}

interface PageHeroProps {
  title: ReactNode;
  lead?: ReactNode;
  /** A photograph under a palm scrim; without one the hero is a plain palm band. */
  image?: string;
  /** Words for the photograph when it shows the subject (an article's place); decorative otherwise. */
  imageAlt?: string;
  /** Long titles (articles) set a step smaller. */
  compact?: boolean;
  /** Short pills above the title: facts, never labels. */
  chips?: readonly (string | LinkedChip)[];
  actions?: ReactNode;
  id?: string;
}

/** An apartment photo carries the logo in its top corner: shown from its foot, the crop leaves that corner out. */
const isApartmentPhoto = (src: string): boolean => /^\/assets\/\d-/.test(src);

const step = (i: number) => ({ "--i": i }) as CSSProperties;

/**
 * The first screen of an inner page: the place full-bleed (or the palm band),
 * the page's h1 set large, one sentence and its actions. It enters once in
 * CSS, so it plays from the prerendered HTML. Over a photograph a low sun
 * breathes and the next block rises into its foot as a wave (immersive.css,
 * Shorelines).
 */
export default function PageHero({ title, lead, image, imageAlt = "", compact = false, chips, actions, id = "page-title" }: PageHeroProps) {
  return (
    <section className={image ? "phero" : "phero phero--plain"} aria-labelledby={id}>
      {image && (
        <>
          <ResponsiveImage
            className={isApartmentPhoto(image) ? "phero__img phero__img--foot enter-settle" : "phero__img enter-settle"}
            src={image}
            sizes="100vw"
            alt={imageAlt}
            loading="eager"
            fetchPriority="high"
          />
          <span className="phero__scrim" aria-hidden="true" />
        </>
      )}
      <div className="container">
        <div className="phero__body">
          {chips && chips.length > 0 && (
            <ul className="chips enter-rise" style={step(0)}>
              {chips.map((chip) =>
                typeof chip === "string" ? (
                  <li key={chip} className="chip chip--photo">
                    {chip}
                  </li>
                ) : (
                  <li key={chip.label}>
                    <Link viewTransition to={chip.to} className="chip chip--photo chip--link">
                      {chip.label}
                    </Link>
                  </li>
                ),
              )}
            </ul>
          )}
          <h1 id={id} className={compact ? "phero__title phero__title--compact enter-lift" : "phero__title enter-lift"} style={step(1)}>
            {title}
          </h1>
          {lead && (
            <p className="phero__lead enter-rise" style={step(2)}>
              {lead}
            </p>
          )}
          {actions && (
            <div className="phero__actions enter-rise" style={step(3)}>
              {actions}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
