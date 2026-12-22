import { useEffect, useState } from "react";
import { Link, useLocation, useMatches } from "react-router";
import { ChevronLeft, ChevronRight, Shield, Star } from "@/components/icons";
import { useLanguage } from "@/contexts/LanguageContext";
import { useLocalizedHref } from "@/lib/i18n";
import { allApartments, googleReviews, PRICE_DZD_MIN, siteConfig } from "@/data/appData";
import { DZD_UNIT, fill, formatNumber } from "@/components/home/format";
import { fullNameOf, nameOf, thumbOf } from "./apartment";
import BookingCta from "./BookingCta";
import { whatsappHref } from "./contact-links";
import { useGoogleRating } from "@/lib/google-place";

/** The bar rises once the reader is this far down the first screen. */
const SHOW_AFTER = 0.6;
const DETAIL_PATH = /\/apartments\/([^/]+)\/?$/;

/**
 * The booking bar that follows the reader on every page, after the product
 * page school: on an apartment page it steps to the neighbouring apartments
 * and books that one; elsewhere it shows the Google rating, and the button
 * carries the lowest nightly rate. The middle keeps the deposit terms visible.
 * On a phone, where the button has no room for it, the rate replaces the rating.
 * It replaces the floating WhatsApp button, and is inert while
 * it waits below the screen.
 */
export default function BookingBar() {
  const { t, language } = useLanguage();
  const googleRating = useGoogleRating(googleReviews.rating);
  const loc = useLocalizedHref();
  const { pathname } = useLocation();
  const [shown, setShown] = useState(false);

  const slug = DETAIL_PATH.exec(pathname)?.[1];
  const index = slug ? allApartments.findIndex((a) => a.slug === slug) : -1;
  const apartment = index >= 0 ? allApartments[index] : undefined;

  useEffect(() => {
    const update = () => setShown(window.scrollY > window.innerHeight * SHOW_AFTER);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [pathname]);

  const price = apartment?.pricedz ?? PRICE_DZD_MIN;
  const priceText = `${formatNumber(language, price)} ${DZD_UNIT[language]}`;
  const name = apartment ? nameOf(t, apartment) : undefined;
  const article = useArticleTitle();
  const href = whatsappHref(t.contact.message, {
    apartment: apartment && name ? { name, id: apartment.id, phone: apartment.contactPhone } : undefined,
    article,
  });

  return (
    <aside className="bbar" aria-label={t.kit.bar.label} data-shown={shown ? "" : undefined} inert={!shown}>
      <div className="container bbar__inner">
        {apartment && name ? (
          <ApartmentStepper index={index} name={fullNameOf(t, apartment)} image={apartment.image} loc={loc} prev={t.kit.bar.prev} next={t.kit.bar.next} />
        ) : (
          <p className="bbar__from">
            <small>{siteConfig.name}</small>
            <strong>
              <Star className="bbar__star" aria-hidden="true" />
              {fill(t.kit.detail.rating, { rating: formatNumber(language, googleRating, { minimumFractionDigits: 1 }) })}
            </strong>
            {/* On a phone the button loses its price: the rate stands here instead of the rating. */}
            <span className="bbar__rate">{fill(t.kit.bar.offSeason, { price: priceText })}</span>
          </p>
        )}

        <p className="bbar__lines">
          <Shield aria-hidden="true" />
          {t.kit.bar.lines[0]}
        </p>

        <BookingCta className="bbar__cta" href={href} price={priceText} />
      </div>
    </aside>
  );
}

/** The title of the blog article on screen: the message then says which one brought the guest. */
function useArticleTitle(): string | undefined {
  for (const { loaderData } of useMatches()) {
    const title = (loaderData as { article?: { title?: unknown } } | undefined)?.article?.title;
    if (typeof title === "string") return title;
  }
  return undefined;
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
