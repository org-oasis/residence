import { Link } from "react-router";
import { Whatsapp } from "@/components/icons";
import { DZD_UNIT, fill, formatNumber } from "@/components/home/format";
import { useLanguage } from "@/contexts/LanguageContext";
import { apartmentsForArticle } from "@/data/article-apartments";
import { peakRateDzd, tierForType } from "@/data/pricing";
import { useLocalizedHref } from "@/lib/i18n";
import { nameOf, numberOf, thumbOf } from "./apartment";
import { whatsappHref } from "./contact-links";

interface ArticleCloseProps {
  slug: string;
  /** Named in the message, so the owner knows what the guest was reading. */
  title: string;
}

/** The end of every article: who we are, the price on request, and two apartments that suit the topic. */
export default function ArticleClose({ slug, title }: ArticleCloseProps) {
  const { t, language } = useLanguage();
  const loc = useLocalizedHref();
  const words = t.kit.article;

  return (
    <section className="kit-section band-palm" aria-labelledby="article-close-title">
      <div className="container article-close">
        <div>
          <h2 id="article-close-title" className="h-section">
            {words.title}
          </h2>
          <p className="lead">{words.text}</p>
          <div className="article-close__actions">
            <a
              href={whatsappHref(t.contact.message, { article: title })}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn--sun press"
            >
              <Whatsapp aria-hidden="true" />
              {words.ask}
            </a>
            <Link viewTransition to={loc("/apartments")} className="btn btn--glass press">
              {words.see}
            </Link>
          </div>
        </div>
        <ul className="article-close__list">
          {apartmentsForArticle(slug).map((apartment) => {
            const inDinars = (amount: number) => `${formatNumber(language, amount)} ${DZD_UNIT[language]}`;
            const summer = inDinars(peakRateDzd(tierForType(apartment.type)));
            return (
              <li key={apartment.id}>
                <Link viewTransition to={loc(`/apartments/${apartment.slug}`)} className="article-close__apt">
                  <img src={thumbOf(apartment.image)} alt="" width={96} height={96} loading="lazy" decoding="async" />
                  <span>
                    <strong>
                      {nameOf(t, apartment)} {numberOf(t, apartment)}
                    </strong>
                    <span>{fill(t.landing.board.guests, { n: apartment.capacity })}</span>
                    <span>{fill(t.kit.bar.offSeason, { price: inDinars(apartment.pricedz) })}</span>
                    <span>{fill(t.kit.bar.summer, { price: summer })}</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
