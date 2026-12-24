import type { CSSProperties } from "react";
import { Link, type MetaFunction } from "react-router";
import { ArrowRight, Building, FileCheck, MapPin, MessageCircle, Phone, Telegram, Whatsapp } from "@/components/icons";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { phoneHref, telegramHref, whatsappHref } from "@/components/kit/contact-links";
import IconBadge, { type BadgeDeco } from "@/components/kit/IconBadge";
import PageHero from "@/components/kit/PageHero";
import { useLanguage } from "@/contexts/LanguageContext";
import { siteConfig } from "@/data/appData";
import { dictFor, isLang, DEFAULT_LANG, useLocalizedHref, type Lang } from "@/lib/i18n";
import { buildAboutPage, buildBreadcrumbList } from "@/lib/jsonld";
import { buildMeta } from "@/lib/seo";

/** Hero photograph: Larbi Ben M'hidi beach, 700 m from the residence. */
const HERO_PHOTO = "/assets/COMMON/05.avif";

const SECTIONS = [
  { key: "residence", Icon: Building, deco: "rings", to: "/apartments" },
  { key: "place", Icon: MapPin, deco: "dots", to: "/attractions" },
  { key: "guides", Icon: FileCheck, deco: "rays", to: "/blog" },
  { key: "corrections", Icon: MessageCircle, deco: "rings", to: "/contact" },
] as const satisfies readonly { key: string; Icon: typeof Building; deco: BadgeDeco; to: string }[];

export const meta: MetaFunction = ({ params }) => {
  const lang: Lang = isLang(params.lang) ? params.lang : DEFAULT_LANG;
  const t = dictFor(lang);
  return buildMeta({
    lang,
    pathname: "/a-propos",
    title: t.seo.about.title,
    description: t.seo.about.description,
    jsonLd: [
      buildBreadcrumbList([
        { name: t.nav.home, url: `/${lang}` },
        { name: t.nav.about, url: `/${lang}/a-propos` },
      ]),
      buildAboutPage(lang, t.about.title),
    ],
  });
};

export default function About() {
  const { t } = useLanguage();
  const loc = useLocalizedHref();
  const { host, sections } = t.about;

  return (
    <div className="min-h-screen flex flex-col overflow-x-clip">
      <Navbar overlay />
      <main id="main-content" tabIndex={-1} className="flex-1">
        <PageHero image={HERO_PHOTO} title={t.about.title} lead={t.about.subtitle} />

        <section className="kit-section" aria-labelledby="about-host">
          <div className="container">
            <div className="mx-auto flex max-w-3xl flex-col items-center gap-6 text-center sm:flex-row sm:items-start sm:gap-8 sm:text-start rv">
              <img
                src={siteConfig.logo}
                alt={t.about.logoAlt}
                width={128}
                height={128}
                loading="lazy"
                decoding="async"
                className="size-32 flex-none rounded-full border bg-card"
              />
              <div>
                <h2 id="about-host" className="h-section">
                  {host.name}
                </h2>
                <p className="mt-1 font-medium text-[var(--color-palm)]">{host.role}</p>
                <p className="mt-4 leading-relaxed text-muted-foreground">{host.text}</p>
                <ul className="mt-4 flex flex-wrap justify-center gap-x-6 sm:justify-start">
                  <li>
                    <a className="text-link text-link--channel" href={whatsappHref(t.contact.message)} target="_blank" rel="noopener noreferrer">
                      <Whatsapp aria-hidden="true" />
                      WhatsApp
                    </a>
                  </li>
                  <li>
                    <a className="text-link text-link--channel" href={telegramHref(t.contact.message)} target="_blank" rel="noopener noreferrer">
                      <Telegram aria-hidden="true" />
                      Telegram
                    </a>
                  </li>
                  <li>
                    <a className="text-link text-link--channel" href={phoneHref()}>
                      <Phone aria-hidden="true" />
                      {t.contact.phone}
                    </a>
                  </li>
                </ul>
              </div>
            </div>

            <div className="mt-16 grid grid-cols-1 gap-5 md:grid-cols-2 rv-stagger">
              {SECTIONS.map(({ key, Icon, deco, to }, i) => (
                <article
                  key={key}
                  className="flex items-start gap-4 rounded-3xl border bg-card p-6"
                  style={{ "--i": i % 2 } as CSSProperties}
                >
                  <IconBadge icon={<Icon />} deco={deco} size="sm" />
                  <div className="pt-1">
                    <h2 className="mb-2 text-lg font-semibold">{sections[key].title}</h2>
                    <p className="text-sm leading-relaxed text-muted-foreground">{sections[key].body}</p>
                    <Link viewTransition to={loc(to)} className="text-link mt-2">
                      {sections[key].link}
                      <ArrowRight aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
