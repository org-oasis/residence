import { Phone, Telegram, Whatsapp } from "@/components/icons";
import { phoneHref, telegramHref, whatsappHref } from "@/components/kit/contact-links";
import { useLanguage } from "@/contexts/LanguageContext";
import { contactInfo } from "@/data/appData";

/** The page's last word: how to book, in the palm of the logo. */
export default function BookingClose() {
  const { t } = useLanguage();
  const c = t.landing.close;
  const phone = contactInfo.phone.primary;
  const [callBefore, callAfter = ""] = c.call.split("{phone}");

  return (
    <section className="home-section close-band" aria-labelledby="close-title">
      <div className="container">
        <h2 id="close-title" className="h-section">
          {c.title}
        </h2>
        <p className="close-band__lead">{c.lead}</p>
        <div className="close-band__actions">
          <a
            href={whatsappHref(t.contact.message)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn--sun press"
          >
            <Whatsapp aria-hidden="true" />
            {t.landing.hero.book}
          </a>
          <a
            href={telegramHref(t.contact.message)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn--glass press"
          >
            <Telegram aria-hidden="true" />
            Telegram
          </a>
          <a href={phoneHref()} className="btn btn--glass press">
            <Phone aria-hidden="true" />
            <span>
              {callBefore}
              <bdi dir="ltr">{phone}</bdi>
              {callAfter}
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}
