import type { CSSProperties } from "react";
import { Link } from "react-router";
import { Star, Whatsapp } from "@/components/icons";
import { ResponsiveImage } from "@/components/ResponsiveImage";
import { useLanguage } from "@/contexts/LanguageContext";
import { useLocalizedHref } from "@/lib/i18n";
import { contactInfo, googleReviews, PRICE_DZD_MIN, siteConfig } from "@/data/appData";
import { DZD_UNIT, formatNumber } from "./format";

const step = (i: number) => ({ "--i": i }) as CSSProperties;

/**
 * The first screen: the Filfila shore full-bleed, what is sold and where in
 * the h1, the booking action, and three hard facts. It enters once, in CSS,
 * so it plays from the prerendered HTML; the photograph is painted at once
 * (React preloads the eager image) and only settles from a slight
 * zoom.
 */
export default function HomeHero() {
  const { t, language } = useLanguage();
  const loc = useLocalizedHref();
  const h = t.landing.hero;

  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero__media">
        <ResponsiveImage
          src={siteConfig.heroImage}
          sizes="100vw"
          alt={h.imageAlt}
          loading="eager"
          fetchPriority="high"
          className="hero__img enter-settle"
        />
      </div>
      <div className="hero__scrim" aria-hidden="true" />

      <div className="container hero__content">
        <h1 id="hero-title" className="hero__title">
          {h.titleLines.map((line, i) => (
            <span key={line} className="line-mask enter-line" style={step(i)}>
              <span>{line}</span>
            </span>
          ))}
        </h1>
        <p className="hero__lead enter-rise" style={step(0)}>
          {h.lead}
        </p>

        <div className="hero__actions enter-rise" style={step(1)}>
          <a
            href={contactInfo.social.whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn--sun press"
          >
            <Whatsapp aria-hidden="true" />
            {h.book}
          </a>
          <Link viewTransition to={loc("/apartments")} className="btn btn--glass press">
            {h.browse}
          </Link>
        </div>

        <ul className="hero__facts enter-rise" style={step(2)}>
          <li className="fact">
            <span className="fact__value">{h.beachValue}</span>
            <span className="fact__label">{h.beachLabel}</span>
          </li>
          <li>
            <a
              className="fact"
              href={googleReviews.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span className="fact__value">
                <Star className="fact__star" aria-hidden="true" />
                {formatNumber(language, googleReviews.rating, { minimumFractionDigits: 1 })}
              </span>
              <span className="fact__label">{h.ratingLabel}</span>
            </a>
          </li>
          <li className="fact">
            <span className="fact__value">
              <span className="fact__pre">{t.landing.board.from}</span>
              {formatNumber(language, PRICE_DZD_MIN)} {DZD_UNIT[language]}
            </span>
            <span className="fact__label">{h.fromLabel}</span>
          </li>
        </ul>
      </div>
    </section>
  );
}
