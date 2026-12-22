import type { MetaFunction } from "react-router";
import { Clock, Cigarette, PawPrint, Volume2, Users, FileCheck, Wrench, Shield } from "@/components/icons";
import type { CSSProperties } from "react";
import Navbar from "@/components/Navbar";
import PageHero from "@/components/kit/PageHero";
import IconBadge, { type BadgeDeco } from "@/components/kit/IconBadge";
import Footer from "@/components/Footer";
import { useLanguage } from "@/contexts/LanguageContext";
import { dictFor, isLang, DEFAULT_LANG, type Lang } from "@/lib/i18n";
import { buildMeta } from "@/lib/seo";
import { buildBreadcrumbList } from "@/lib/jsonld";

/** Hero photograph: A bright living room of the residence: the rules keep it that way. */
const HERO_PHOTO = "/assets/2-F2/01.avif";

const DECOS: readonly BadgeDeco[] = ["rings", "dots", "rays"];

export const meta: MetaFunction = ({ params }) => {
  const lang: Lang = isLang(params.lang) ? params.lang : DEFAULT_LANG;
  const t = dictFor(lang);
  return buildMeta({
    lang,
    pathname: "/reglement",
    title: t.seo.reglement.title,
    description: t.seo.reglement.description,
    image: "/og/og-reglement.png",
    jsonLd: [
      buildBreadcrumbList([
        { name: t.nav.home, url: `/${lang}` },
        { name: t.nav.reglement, url: `/${lang}/reglement` },
      ]),
    ],
  });
};

export default function Reglement() {
  const { t } = useLanguage();

  const sections = [
    { icon: Clock, key: "checkInOut" as const },
    { icon: Cigarette, key: "smoking" as const },
    { icon: PawPrint, key: "pets" as const },
    { icon: Volume2, key: "noise" as const },
    { icon: Users, key: "events" as const },
    { icon: FileCheck, key: "documents" as const },
    { icon: Wrench, key: "damages" as const },
    { icon: Shield, key: "neighbourhood" as const },
  ];

  return (
    <div className="min-h-screen flex flex-col overflow-x-clip">
      <Navbar overlay />
      <main id="main-content" tabIndex={-1} className="flex-1">
        <PageHero image={HERO_PHOTO} title={t.reglement.title} lead={t.reglement.subtitle} />

        <section className="kit-section" aria-label={t.reglement.title}>
          <div className="container">
            <p className="lead mx-auto max-w-3xl text-center rv">{t.reglement.intro}</p>

            <ul className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3 rv-stagger">
              {sections.map(({ icon: Icon, key }, i) => (
                <li key={key} style={{ "--i": i % 3 } as CSSProperties}>
                  <article className="flex h-full items-start gap-4 rounded-3xl border bg-card p-6">
                    <IconBadge icon={<Icon />} deco={DECOS[i % DECOS.length]} size="sm" />
                    <div className="pt-1">
                      <h2 className="mb-2 text-lg font-semibold">{t.reglement.sections[key].title}</h2>
                      <p className="text-sm leading-relaxed text-muted-foreground">{t.reglement.sections[key].body}</p>
                    </div>
                  </article>
                </li>
              ))}
            </ul>

            <p className="mx-auto mt-12 max-w-3xl border-s-4 border-[var(--color-lagoon)] ps-5 text-sm text-muted-foreground rv">
              {t.reglement.acknowledgement}
            </p>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
