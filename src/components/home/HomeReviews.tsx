import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { ArrowRight, Pause, Play, Star } from "@/components/icons";
import { useLanguage } from "@/contexts/LanguageContext";
import { googleReviews, testimonials } from "@/data/appData";
import { googlePlaceEnabled, loadGooglePlace, useGooglePlace, type GoogleReview } from "@/lib/google-place";
import { fill, formatNumber } from "./format";

const noSubscription = () => () => {};
const inBrowser = () => true;
const onServer = () => false;

/** Copies of the list in one half of the loop, so a half is always wider than the widest screen. */
const MIN_CARDS_PER_HALF = 8;
/** Ask Google this far ahead of the section, so its reviews arrive before they are on screen. */
const PREFETCH_MARGIN = "1000px 0px";

interface ReviewCard {
  key: string;
  author: string;
  where?: string;
  authorUri?: string | null;
  photoUri?: string | null;
  text: string;
  lang: string;
  note?: string;
}

/**
 * Five-star reviews running past on a slow band, with the Google rating beside
 * a link to the listing so anyone can check it.
 *
 * The HTML carries the residence's own five-star testimonials once, as a row a
 * visitor can swipe. In the browser the list is copied to close the loop and
 * starts to run; when the section comes near, Google's five-star reviews and
 * live rating replace it (lib/google-place), credited to their authors and to
 * Google Maps as Google's terms require. Hover, keyboard focus, its button and
 * the sea control stop the band, and under reduced motion it stays a row.
 */
export default function HomeReviews() {
  const { t, language } = useLanguage();
  const r = t.landing.reviews;
  const { pause, play } = t.kit.ticker;
  const looping = useSyncExternalStore(noSubscription, inBrowser, onServer);
  const [paused, setPaused] = useState(false);
  const live = useGooglePlace();
  const section = useRef<HTMLElement>(null);

  useEffect(() => {
    const node = section.current;
    if (!googlePlaceEnabled || !node) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        loadGooglePlace(language);
      },
      { rootMargin: PREFETCH_MARGIN },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [language]);

  const fromGoogle = live !== null && live.reviews.length > 0;
  const cards: ReviewCard[] = fromGoogle
    ? live.reviews.map((review: GoogleReview) => ({
        key: review.id,
        author: review.author,
        authorUri: review.authorUri,
        photoUri: review.photoUri,
        text: review.text,
        lang: review.lang,
        note: review.translated ? r.googleTranslated : undefined,
      }))
    : testimonials
        .filter((review) => review.rating === 5)
        .map((review) => {
          // The residence's reviews were written in French: the English page
          // shows the translation and says so, the others quote them as written.
          const translated = language === "en" && Boolean(review.translatedContent);
          return {
            key: `${review.id}`,
            author: review.name,
            where: review.location,
            text: translated ? review.translatedContent : review.originalContent,
            lang: translated ? "en" : "fr",
            note: translated ? r.translated : undefined,
          };
        });
  const rating = formatNumber(language, live?.rating ?? googleReviews.rating, { minimumFractionDigits: 1 });
  const repeats = Math.max(1, Math.ceil(MIN_CARDS_PER_HALF / Math.max(cards.length, 1)));

  const card = (review: ReviewCard, key: string) => (
    // The card takes the direction of the review it quotes (French reads left
    // to right on the Arabic page too); names are isolated by CSS.
    <li key={key} className="review" dir="auto">
      <figure>
        <blockquote lang={review.lang}>
          <p className="review__quote">{review.text}</p>
        </blockquote>
        {review.note && <p className="review__translation">{review.note}</p>}
      </figure>
      <p className="review__who">
        {review.photoUri && (
          <img
            className="review__avatar"
            src={review.photoUri}
            alt=""
            width={36}
            height={36}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
          />
        )}
        {review.authorUri ? (
          <a className="review__name" href={review.authorUri} target="_blank" rel="noopener noreferrer">
            {review.author}
          </a>
        ) : (
          <span className="review__name">{review.author}</span>
        )}
        {review.where && <span className="review__where">{review.where}</span>}
      </p>
    </li>
  );

  return (
    <section ref={section} className="home-section reviews" aria-labelledby="reviews-title">
      <div className="container">
        <div className="reviews__head">
          <h2 id="reviews-title" className="h-section">
            {r.title}
          </h2>
          <div className="reviews__tools">
            <a href={googleReviews.url} target="_blank" rel="noopener noreferrer" className="text-link draw-underline">
              <span className="reviews__score">
                <Star aria-hidden="true" />
                {fill(r.rating, { rating })}
              </span>
              <ArrowRight aria-hidden="true" />
            </a>
            {looping && (
              <button
                type="button"
                className="reviews__toggle press"
                aria-label={paused ? play : pause}
                onClick={() => setPaused((value) => !value)}
              >
                {paused ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="reviews__viewport" data-loop={looping ? "" : undefined} data-paused={paused ? "" : undefined}>
        <div className="reviews__track" style={looping ? ({ "--n": cards.length * repeats } as CSSProperties) : undefined}>
          <ul className="reviews__list">{cards.map((review) => card(review, review.key))}</ul>
          {/* Copies that only close the loop: hidden from assistive technology and out of tab order. */}
          {looping && (
            <ul className="reviews__list" aria-hidden="true" inert>
              {Array.from({ length: 2 * repeats - 1 }, (_, i) => cards.map((review) => card(review, `${review.key}-${i}`)))}
            </ul>
          )}
        </div>
      </div>

      {fromGoogle && (
        <p className="container reviews__source">
          {r.source} <span className="reviews__gmp" translate="no">Google Maps</span>
        </p>
      )}
    </section>
  );
}
