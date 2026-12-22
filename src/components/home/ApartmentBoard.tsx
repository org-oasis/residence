import { useState } from "react";
import { Link, useViewTransitionState } from "react-router";
import { ArrowRight } from "@/components/icons";
import { NumberTicker } from "@/components/motion/NumberTicker";
import { ResponsiveImage } from "@/components/ResponsiveImage";
import { thumbOf } from "@/components/kit/apartment";
import { useLanguage } from "@/contexts/LanguageContext";
import { useLocalizedHref, type Lang } from "@/lib/i18n";
import { allApartments } from "@/data/appData";
import { eurFrom, peakRateDzd, tierForType, type TierKey } from "@/data/pricing";
import { APARTMENT_PHOTO_TRANSITION } from "@/lib/viewTransition";
import { DZD_UNIT, fill, formatNumber, NUMBER_LOCALE } from "./format";

type Currency = "dzd" | "eur";

const photoName = (on: boolean) => (on ? { viewTransitionName: APARTMENT_PHOTO_TRANSITION } : undefined);

/** The July and August rate, in the currency on show. */
function summerRate(tier: TierKey, currency: Currency, language: Lang): string {
  const dzd = peakRateDzd(tier);
  if (currency === "dzd") return `${formatNumber(language, dzd)} ${DZD_UNIT[language]}`;
  return language === "en" ? `€${formatNumber(language, eurFrom(dzd))}` : `${formatNumber(language, eurFrom(dzd))} €`;
}

/** A row's own photograph (phones), named while navigating to its apartment. */
function RowThumb({ href, src }: { href: string; src: string }) {
  const leaving = useViewTransitionState(href);
  return (
    <span className="board__thumb hover-zoom">
      <img
        src={thumbOf(src)}
        alt=""
        width={288}
        height={288}
        loading="lazy"
        decoding="async"
        style={photoName(leaving)}
      />
    </span>
  );
}

/**
 * The seven apartments as one board: name, guests, size, the off-season rate
 * and the rate of July and August. On a wide screen the photograph of the row under the pointer (or the
 * keyboard) stands beside the list; on a phone each row carries its own.
 * The dinar/euro switch rolls every price like an odometer (NumberTicker).
 */
export default function ApartmentBoard() {
  const { t, language } = useLanguage();
  const loc = useLocalizedHref();
  const b = t.landing.board;
  const [currency, setCurrency] = useState<Currency>("dzd");
  const [active, setActive] = useState(0);
  // Photographs the preview has needed so far: loaded on demand, then kept
  // so the cross-fade always has the previous picture underneath.
  const [seen, setSeen] = useState<readonly number[]>([0]);

  const show = (i: number) => {
    setActive(i);
    setSeen((list) => (list.includes(i) ? list : [...list, i]));
  };

  const euroFirst = language === "en";
  const hrefOf = (i: number) => loc(`/apartments/${allApartments[i].slug}`);
  // The preview shows the row under the pointer, which is the row clicked.
  const previewLeaving = useViewTransitionState(hrefOf(active));

  return (
    <section id="apartments" className="home-section" aria-labelledby="board-title">
      <div className="container">
        <div className="board__head">
          <div>
            <h2 id="board-title" className="h-section">
              {b.title}
            </h2>
            <p className="lead">{b.lead}</p>
          </div>
          <fieldset className="seg" aria-label={b.currency}>
            <button type="button" aria-pressed={currency === "dzd"} onClick={() => setCurrency("dzd")}>
              {b.dzd}
            </button>
            <button type="button" aria-pressed={currency === "eur"} onClick={() => setCurrency("eur")}>
              {b.eur}
            </button>
          </fieldset>
        </div>

        <div className="board__grid">
          <div className="board__preview" aria-hidden="true">
            {seen.map((i) => (
              <ResponsiveImage
                key={allApartments[i].id}
                src={allApartments[i].image}
                sizes="(min-width: 64rem) 40vw, 1px"
                alt=""
                data-active={i === active ? "" : undefined}
                style={photoName(i === active && previewLeaving)}
              />
            ))}
          </div>

          <ol className="board__list" aria-label={b.label}>
            {allApartments.map((apartment, i) => {
              const name =
                t.apartmentNames[apartment.name as keyof typeof t.apartmentNames] ?? apartment.name;
              const amount = currency === "dzd" ? apartment.pricedz : apartment.priceeur;
              const unit = currency === "dzd" ? DZD_UNIT[language] : "€";
              return (
                <li key={apartment.id}>
                  <Link
                    viewTransition
                    to={hrefOf(i)}
                    className="board__row"
                    data-active={i === active ? "" : undefined}
                    onPointerEnter={() => show(i)}
                    onFocus={() => show(i)}
                  >
                    <RowThumb href={hrefOf(i)} src={apartment.image} />
                    <span className="board__num" aria-hidden="true">
                      {apartment.id.padStart(2, "0")}
                    </span>
                    <span className="board__name">{name}</span>
                    <span className="board__meta">
                      <span>{fill(b.guests, { n: apartment.capacity })}</span>
                      <span>{fill(b.size, { n: formatNumber(language, apartment.size) })}</span>
                    </span>
                    <span className="board__price">
                      <span className="board__small">{b.from}</span>
                      <span className="board__amount">
                        {euroFirst && currency === "eur" && <span>{unit}</span>}
                        <NumberTicker value={amount} locale={NUMBER_LOCALE[language]} />
                        {!(euroFirst && currency === "eur") && <span>{unit}</span>}
                      </span>
                      <span className="board__small">{b.perNight}</span>
                      <span className="board__small board__summer">
                        {fill(b.summer, { price: summerRate(tierForType(apartment.type), currency, language) })}
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ol>
        </div>

        <div className="board__foot">
          <p className="board__note" aria-live="polite">
            {currency === "eur" ? b.approx : ""}
          </p>
          <Link viewTransition to={loc("/apartments")} className="text-link draw-underline">
            {b.all}
            <ArrowRight aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
