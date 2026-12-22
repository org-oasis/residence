import { ArrowRight, Star } from "@/components/icons";
import { useLanguage } from "@/contexts/LanguageContext";
import { googleReviews, testimonials } from "@/data/appData";
import { fill, formatNumber } from "./format";

/**
 * Three guests in their own words, with the Google rating beside a link to
 * the listing so anyone can check it. The reviews were written in French:
 * the French and Arabic pages quote them as written, the English page shows
 * the translation and says so.
 */
export default function HomeReviews() {
  const { t, language } = useLanguage();
  const r = t.landing.reviews;
  const rating = formatNumber(language, googleReviews.rating, { minimumFractionDigits: 1 });

  return (
    <section className="home-section reviews" aria-labelledby="reviews-title">
      <div className="container">
        <div className="reviews__head">
          <h2 id="reviews-title" className="h-section">
            {r.title}
          </h2>
          <a
            href={googleReviews.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-link draw-underline"
          >
            <span className="reviews__score">
              <Star aria-hidden="true" />
              {fill(r.rating, { rating })}
            </span>
            <ArrowRight aria-hidden="true" />
          </a>
        </div>

        <ul className="reviews__grid">
          {testimonials.map((review) => {
            const translated = language === "en" && review.translatedContent;
            return (
              <li key={review.id} className="review">
                <figure>
                  <blockquote lang={translated ? "en" : "fr"} dir="ltr">
                    <p className="review__quote">
                      {translated ? review.translatedContent : review.originalContent}
                    </p>
                  </blockquote>
                  {translated && <p className="review__translation">{r.translated}</p>}
                </figure>
                <p className="review__who">
                  <span className="review__name" dir="auto">{review.name}</span>
                  <span className="review__where">{review.location}</span>
                </p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
