
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import type { ComponentType, ReactNode } from "react";
import { type IconProps, MapPin, Phone, Clock, Whatsapp, Telegram } from "@/components/icons";
import PageHero from "@/components/kit/PageHero";
import IconBadge, { type BadgeDeco } from "@/components/kit/IconBadge";
import { whatsappHref } from "@/components/kit/whatsapp";
import FaqList from "@/components/kit/FaqList";
import { useLanguage } from "@/contexts/LanguageContext";
import { contactInfo, googleMapsUrl } from "@/data/appData";
import type { MetaFunction } from "react-router";
import { dictFor, isLang, DEFAULT_LANG, type Lang } from "@/lib/i18n";
import { buildMeta } from "@/lib/seo";
import { buildBreadcrumbList, buildFaqPage } from "@/lib/jsonld";

const FAQ_KEYS = [
  "checkInOut",
  "parking",
  "pets",
  "restaurant",
  "capacity",
  "amenities",
] as const;

export const meta: MetaFunction = ({ params }) => {
  const lang: Lang = isLang(params.lang) ? params.lang : DEFAULT_LANG;
  const t = dictFor(lang);
  return buildMeta({
    lang,
    pathname: "/contact",
    title: t.seo.contact.title,
    description: t.seo.contact.description,
    image: "/og/og-contact.png",
    jsonLd: [
      buildBreadcrumbList([
        { name: t.nav.home, url: `/${lang}` },
        { name: t.nav.contact, url: `/${lang}/contact` },
      ]),
      buildFaqPage(
        FAQ_KEYS.map((key) => ({
          question: t.contact.questions[key].question,
          answer: t.contact.questions[key].answer,
        })),
      ),
    ],
  });
};

/** One way to reach the residence: its badge, its name and the line to use. */
interface Channel {
  key: string;
  Icon: ComponentType<IconProps>;
  deco: BadgeDeco;
  title: string;
  lines: ReactNode;
}

export default function Contact() {
  const { t } = useLanguage();
  const phoneHref = `tel:${contactInfo.phone.primary.replace(/[^+\d]/g, "")}`;
  const linkClass = "text-muted-foreground transition-colors hover:text-[var(--color-palm)]";

  const channels: Channel[] = [
    {
      key: "whatsapp",
      Icon: Whatsapp,
      deco: "rings",
      title: "WhatsApp",
      lines: (
        <a href={contactInfo.social.whatsapp} target="_blank" rel="noopener noreferrer" className={linkClass} dir="ltr">
          {contactInfo.phone.primary.split("(")[0].trim()}
        </a>
      ),
    },
    {
      key: "phone",
      Icon: Phone,
      deco: "dots",
      title: t.contact.phone,
      lines: (
        <a href={phoneHref} className={linkClass} dir="ltr">
          {contactInfo.phone.primary}
        </a>
      ),
    },
    {
      key: "telegram",
      Icon: Telegram,
      deco: "rays",
      title: "Telegram",
      lines: (
        <a href={contactInfo.social.telegram} target="_blank" rel="noopener noreferrer" className={linkClass} dir="ltr">
          @residence_oasis
        </a>
      ),
    },
    {
      key: "address",
      Icon: MapPin,
      deco: "rings",
      title: t.contact.address,
      lines: (
        <a href={googleMapsUrl} target="_blank" rel="noopener noreferrer" className={linkClass}>
          {contactInfo.address.street}
          <br />
          {contactInfo.address.locality}, {contactInfo.address.region} {contactInfo.address.postalCode}
          <br />
          {contactInfo.address.country}
        </a>
      ),
    },
    {
      key: "hours",
      Icon: Clock,
      deco: "dots",
      title: t.contact.receptionHours,
      lines: (
        <p className="text-muted-foreground">
          {t.contact.receptionDays}: {contactInfo.hours.reception}
          <br />
          {t.contact.checkInTime}
          <br />
          {t.contact.checkOutTime}
        </p>
      ),
    },
  ];

  return (
    <div className="min-h-screen flex flex-col overflow-x-clip">
      <Navbar overlay />

      <main className="flex-1">
        <PageHero
          title={t.contact.title}
          lead={t.contact.subtitle}
          actions={
            <>
              <a className="btn-split" href={whatsappHref(t.contact.messagePrefix)} target="_blank" rel="noopener noreferrer">
                <span className="btn-split__do">
                  <Whatsapp aria-hidden="true" />
                  WhatsApp
                </span>
              </a>
              <a className="btn btn--glass press" href={contactInfo.social.telegram} target="_blank" rel="noopener noreferrer">
                <Telegram className="h-5 w-5" aria-hidden="true" />
                Telegram
              </a>
              <a className="btn btn--glass press" href={phoneHref}>
                <Phone className="h-5 w-5" aria-hidden="true" />
                {t.hero.features.callDirect}
              </a>
            </>
          }
        />

        {/* Every way in, beside the map */}
        <section className="kit-section" aria-labelledby="contact-ways">
          <div className="container split">
            {/* No reveal here: the list starts at the fold, where a half-faded
                line would read as low contrast. */}
            <div>
              <h2 id="contact-ways" className="sr-only">
                {t.contact.title}
              </h2>
              <ul className="grid gap-7">
                {channels.map(({ key, Icon, deco, title, lines }) => (
                  <li key={key} className="flex items-start gap-5">
                    <IconBadge icon={<Icon />} deco={deco} size="sm" />
                    <div className="pt-1">
                      <h3 className="mb-1 font-semibold">{title}</h3>
                      {lines}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
            <div className="split__media rv-photo min-h-[26rem]">
              <iframe
                src={contactInfo.map.embedUrl}
                width="100%"
                height="100%"
                className="absolute inset-0 h-full w-full border-0"
                allowFullScreen
                loading="lazy"
                title={t.contact.address}
              />
            </div>
          </div>
        </section>

        {/* Questions */}
        <section className="kit-section band-tint" aria-labelledby="contact-faq">
          <div className="container">
            <div className="section-head section-head--center rv">
              <h2 id="contact-faq" className="h-section">
                {t.contact.faq}
              </h2>
              <p className="lead">{t.contact.faqSubtitle}</p>
            </div>
            <FaqList
              items={FAQ_KEYS.map((key) => ({
                question: t.contact.questions[key].question,
                answer: t.contact.questions[key].answer,
              }))}
            />
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
