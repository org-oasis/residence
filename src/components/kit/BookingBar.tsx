import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router";
import { ChevronLeft, ChevronRight, MessageCircle, Shield, Star, Waves, Whatsapp } from "@/components/icons";
import { useLanguage } from "@/contexts/LanguageContext";
import { useLocalizedHref } from "@/lib/i18n";
import { allApartments, googleReviews, PRICE_DZD_MIN, siteConfig } from "@/data/appData";
import { DZD_UNIT, fill, formatNumber } from "@/components/home/format";
import { nameOf, nightlyDzd, thumbOf } from "./apartment";
import { whatsappHref } from "./whatsapp";

/** The bar rises once the reader is this far down the first screen. */
const SHOW_AFTER = 0.6;
const LINE_MS = 4200;
const LINE_ICONS = [Shield, Waves, MessageCircle];
const DETAIL_PATH = /\/apartments\/([^/]+)\/?$/;

/**
 * The booking bar that follows the reader on every page, after the product
 * page school: on an apartment page it steps to the neighbouring apartments
 * and books that one; elsewhere it shows the Google rating, and the button
 * carries the lowest nightly rate. The middle turns through the three reasons
 * to book direct. It replaces the floating WhatsApp button, and is inert while
 * it waits below the screen.
 */
export default function BookingBar() {
  const { t, language } = useLanguage();
  const loc = useLocalizedHref();
  const { pathname } = useLocation();
  const [shown, setShown] = useState(false);
  const [line, setLine] = useState(0);
  const lines = t.kit.bar.lines;

  const slug = DETAIL_PATH.exec(pathname)?.[1];
  const index = slug ? allApartments.findIndex((a) => a.slug === slug) : -1;
  const apartment = index >= 0 ? allApartments[index] : undefined;

  useEffect(() => {
    const update = () => setShown(window.scrollY > window.innerHeight * SHOW_AFTER);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [pathname]);

  useEffect(() => {
    if (!shown || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => setLine((l) => (l + 1) % lines.length), LINE_MS);
    return () => window.clearInterval(timer);
  }, [shown, lines.length]);

  const price = apartment ? nightlyDzd(apartment) : PRICE_DZD_MIN;
  const priceText = `${formatNumber(language, price)} ${DZD_UNIT[language]}`;
  const name = apartment ? nameOf(t, apartment) : undefined;
  const href = whatsappHref(
    t.contact.messagePrefix,
    apartment && name ? { name, id: apartment.id, phone: apartment.contactPhone } : undefined,
  );

  return (
    <aside className="bbar" aria-label={t.kit.bar.label} data-shown={shown ? "" : undefined} inert={!shown}>
      <div className="container bbar__inner">
        {apartment && name ? (
          <ApartmentStepper index={index} name={name} image={apartment.image} loc={loc} prev={t.kit.bar.prev} next={t.kit.bar.next} />
        ) : (
          <p className="bbar__from">
            <small>{siteConfig.name}</small>
            <strong>
              <Star className="bbar__star" aria-hidden="true" />
              {fill(t.kit.detail.rating, { rating: formatNumber(language, googleReviews.rating, { minimumFractionDigits: 1 }) })}
            </strong>
          </p>
        )}

        <p className="bbar__lines">
          {lines.map((text, i) => {
            const Icon = LINE_ICONS[i % LINE_ICONS.length];
            return (
              <span key={text} className="bbar__line" data-on={i === line ? "" : undefined}>
                <Icon aria-hidden="true" />
                {text}
              </span>
            );
          })}
        </p>

        <a className="btn-split bbar__cta" href={href} target="_blank" rel="noopener noreferrer">
          <span className="btn-split__do">
            <Whatsapp aria-hidden="true" />
            <span className="lbl-long">{t.kit.bar.bookOn}</span>
            <span className="lbl-short">{t.kit.bar.book}</span>
          </span>
          <span className="btn-split__price">
            {priceText} <small>{t.kit.bar.perNight}</small>
          </span>
        </a>
      </div>
    </aside>
  );
}

interface StepperProps {
  index: number;
  name: string;
  image: string;
  loc: (path: string) => string;
  prev: string;
  next: string;
}

/** Previous and next apartment around the current one, wrapping at the ends. */
function ApartmentStepper({ index, name, image, loc, prev, next }: StepperProps) {
  const count = allApartments.length;
  const before = allApartments[(index - 1 + count) % count];
  const after = allApartments[(index + 1) % count];
  return (
    <div className="bbar__pick">
      <Link viewTransition to={loc(`/apartments/${before.slug}`)} className="bbar__step" aria-label={prev}>
        <ChevronLeft aria-hidden="true" />
      </Link>
      <span className="bbar__current">
        <img src={thumbOf(image)} alt="" width={30} height={30} loading="lazy" decoding="async" />
        <span>{name}</span>
      </span>
      <Link viewTransition to={loc(`/apartments/${after.slug}`)} className="bbar__step" aria-label={next}>
        <ChevronRight aria-hidden="true" />
      </Link>
    </div>
  );
}
