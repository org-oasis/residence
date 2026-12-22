import { Fragment } from "react";
import { Link } from "react-router";
import { Star, Whatsapp } from "@/components/icons";
import { ResponsiveImage } from "@/components/ResponsiveImage";
import SeaToggle from "@/components/kit/SeaToggle";
import { useLanguage } from "@/contexts/LanguageContext";
import { useLocalizedHref } from "@/lib/i18n";
import { contactInfo, googleReviews, PRICE_DZD_MIN } from "@/data/appData";
import { useGoogleRating } from "@/lib/google-place";
import { DZD_UNIT, formatNumber } from "./format";

const HERO_PHOTO = "/assets/COMMON/05.avif";
// Object-fit covers a tall frame with a 1000 × 563 photo. Account for the
// height as well as the viewport width when choosing its encoded size.
const HERO_SIZES = "(max-width: 40rem) max(100vw, 67.5rem, min(163.4svh, 83.5rem)), max(100vw, 72.8rem, min(159.8svh, 99.5rem))";

export default function HomeHero() {
  const { t, language } = useLanguage();
  const loc = useLocalizedHref();
  const h = t.landing.hero;
  const googleRating = useGoogleRating(googleReviews.rating);

  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero__media">
        <ResponsiveImage
          src={HERO_PHOTO}
          sizes={HERO_SIZES}
          alt={h.imageAlt}
          loading="eager"
          fetchPriority="high"
          className="hero__img"
        />
      </div>
      <div className="hero__scrim" aria-hidden="true" />

      <div className="container hero__content">
        <h1 id="hero-title" className="hero__title">
          {h.titleLines.map((line, i) => (
            <Fragment key={line}>
              {i > 0 && " "}
              <span>{line}</span>
            </Fragment>
          ))}
        </h1>
        <p className="hero__lead">
          {h.lead}
        </p>

        <div className="hero__actions">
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

        <ul className="hero__facts">
          <li className="fact">
            <span className="fact__value"><bdi>{h.beachValue}</bdi></span>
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
                <bdi>{formatNumber(language, googleRating, { minimumFractionDigits: 1 })}</bdi>
              </span>
              <span className="fact__label">{h.ratingLabel}</span>
            </a>
          </li>
          <li className="fact">
            <span className="fact__value">
              <span className="fact__pre">{t.landing.board.from}</span>
              <bdi>{formatNumber(language, PRICE_DZD_MIN)} {DZD_UNIT[language]}</bdi>
            </span>
            <span className="fact__label">{h.fromLabel}</span>
          </li>
        </ul>
      </div>
      <SeaToggle />
    </section>
  );
}
