import type { MetaFunction } from "react-router";
import { useParams } from "react-router";
import Navbar from "@/components/Navbar";
import PageHero from "@/components/kit/PageHero";
import PhotoCredits from "@/components/kit/PhotoCredits";
import Footer from "@/components/Footer";
import RouteFailurePage, { routeFailureMeta } from "@/components/RouteFailurePage";
import { useLanguage } from "@/contexts/LanguageContext";
import { dictFor, isLang, DEFAULT_LANG, type Lang } from "@/lib/i18n";
import { buildMeta } from "@/lib/seo";
import { buildBreadcrumbList } from "@/lib/jsonld";

/** Hero photograph: A calm stretch of the coast under the cliffs. */
const HERO_PHOTO = "/assets/COMMON/00-background.avif";

export const LEGAL_SLUGS = [
  "mentions-legales",
  "confidentialite",
  "conditions",
] as const;
export type LegalSlug = (typeof LEGAL_SLUGS)[number];

/** The legal notice names the authors of the photographs that the residence did not take. */
const CREDITS_SLUG: LegalSlug = "mentions-legales";

const SLUG_TO_KEY: Record<LegalSlug, "mentionsLegales" | "confidentialite" | "conditions"> = {
  "mentions-legales": "mentionsLegales",
  confidentialite: "confidentialite",
  conditions: "conditions",
};

function isLegalSlug(s: unknown): s is LegalSlug {
  return typeof s === "string" && (LEGAL_SLUGS as readonly string[]).includes(s);
}

export const meta: MetaFunction = ({ params }) => {
  const lang: Lang = isLang(params.lang) ? params.lang : DEFAULT_LANG;
  if (!isLegalSlug(params.slug)) return routeFailureMeta(lang);
  const slug = params.slug;
  const key = SLUG_TO_KEY[slug];
  const t = dictFor(lang);
  const seo = t.seo.legal[key];
  return buildMeta({
    lang,
    pathname: `/legal/${slug}`,
    title: seo.title,
    description: seo.description,
    jsonLd: [
      buildBreadcrumbList([
        { name: t.nav.home, url: `/${lang}` },
        { name: t.legal.label, url: `/${lang}/legal/${slug}` },
        { name: t.legal[key].title, url: `/${lang}/legal/${slug}` },
      ]),
    ],
  });
};

export default function Legal() {
  const { t, language } = useLanguage();
  const { slug } = useParams<{ slug?: string }>();

  if (!isLegalSlug(slug)) {
    return <RouteFailurePage language={language} />;
  }
  const key = SLUG_TO_KEY[slug];
  const block = t.legal[key];

  return (
    <div className="min-h-screen flex flex-col overflow-x-clip">
      <Navbar overlay />
      <main id="main-content" tabIndex={-1} className="flex-1">
        <PageHero image={HERO_PHOTO} title={block.title} lead={block.subtitle} />

        <section className="kit-section">
          <div className="container max-w-3xl">
            <article>
              {block.sections.map((s, i) => (
                <section key={i} className="mb-8 rv">
                  <h2 className="text-xl font-semibold mb-3">{s.heading}</h2>
                  <p className="text-muted-foreground whitespace-pre-line">
                    {s.body}
                  </p>
                </section>
              ))}
              {slug === CREDITS_SLUG && <PhotoCredits />}
              <p className="text-xs text-muted-foreground mt-12">
                {t.legal.lastUpdated}: {block.lastUpdated}
              </p>
            </article>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
