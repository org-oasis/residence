import type { CSSProperties, ReactNode } from "react";

interface PageHeroProps {
  title: ReactNode;
  lead?: ReactNode;
  /** A photograph under a palm scrim; without one the hero is a plain palm band. */
  image?: string;
  /** Short pills above the title: facts, never labels. */
  chips?: readonly string[];
  actions?: ReactNode;
  id?: string;
}

const step = (i: number) => ({ "--i": i }) as CSSProperties;

/**
 * The first screen of an inner page: the place full-bleed (or the palm band),
 * the page's h1 set large, one sentence and its actions. It enters once in
 * CSS, so it plays from the prerendered HTML. Pages using it pass
 * `<Navbar overlay />`, as the bar sits on a dark ground here.
 */
export default function PageHero({ title, lead, image, chips, actions, id = "page-title" }: PageHeroProps) {
  return (
    <section className={image ? "phero" : "phero phero--plain"} aria-labelledby={id}>
      {image && (
        <>
          <img
            className="phero__img enter-settle"
            src={image}
            srcSet={`${image.replace(/\.avif$/, "-480w.avif")} 480w, ${image.replace(/\.avif$/, "-768w.avif")} 768w, ${image} 1000w`}
            sizes="100vw"
            alt=""
            width={1000}
            height={667}
            fetchPriority="high"
            decoding="async"
          />
          <span className="phero__scrim" aria-hidden="true" />
        </>
      )}
      <div className="container">
        <div className="phero__body">
          {chips && chips.length > 0 && (
            <ul className="chips enter-rise" style={step(0)}>
              {chips.map((chip) => (
                <li key={chip} className="chip chip--photo">
                  {chip}
                </li>
              ))}
            </ul>
          )}
          <h1 id={id} className="phero__title enter-lift" style={step(1)}>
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
