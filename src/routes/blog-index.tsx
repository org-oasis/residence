import { Link } from "react-router";
import type { MetaFunction } from "react-router";
import type { CSSProperties } from "react";
import Navbar from "@/components/Navbar";
import PageHero from "@/components/kit/PageHero";
import Footer from "@/components/Footer";
import { useLanguage } from "@/contexts/LanguageContext";
import {
  dictFor,
  isLang,
  DEFAULT_LANG,
  useLocalizedHref,
  type Lang,
} from "@/lib/i18n";
import { buildMeta, SITE_URL } from "@/lib/seo";
import { buildBreadcrumbList, buildBlogSchema } from "@/lib/jsonld";
import { getAllArticles } from "@/lib/blog";

/** Rusica Park from the air, beside the residence: the leisure the guides are about. */
const HERO_PHOTO = "/assets/COMMON/01.avif";

export const meta: MetaFunction = ({ params }) => {
  const lang: Lang = isLang(params.lang) ? params.lang : DEFAULT_LANG;
  const t = dictFor(lang);
  const articles = getAllArticles(lang);
  const blogUrl = `${SITE_URL}/${lang}/blog`;
  return buildMeta({
    lang,
    pathname: "/blog",
    title: t.seo.blog.title,
    description: t.seo.blog.description,
    image: "/og/og-home.png",
    jsonLd: [
      buildBreadcrumbList([
        { name: t.nav.home, url: `/${lang}` },
        { name: t.nav.blog, url: `/${lang}/blog` },
      ]),
      buildBlogSchema(
        blogUrl,
        articles.map((a) => ({
          url: `${SITE_URL}/${lang}/blog/${a.slug}`,
          headline: a.title,
          description: a.description,
          image: a.heroImage || "/og/og-home.png",
          datePublished: a.datePublished,
        })),
        lang,
      ),
    ],
  });
};

export default function BlogIndex() {
  const { t, language } = useLanguage();
  const loc = useLocalizedHref();
  const articles = getAllArticles(language);

  return (
    <div className="min-h-screen flex flex-col overflow-x-clip">
      <Navbar overlay />
      <main className="flex-1">
        <PageHero
          title={t.blog.title}
          lead={t.blog.subtitle}
          image={HERO_PHOTO}
          actions={
            <Link viewTransition to={loc("/apartments")} className="btn btn--sun press">
              {t.nav.apartments}
            </Link>
          }
        />

        <section className="kit-section">
          <div className="container">
            {articles.length === 0 ? (
              <p className="text-center text-muted-foreground py-20">
                {t.blog.empty}
              </p>
            ) : (
              <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 rv-stagger">
                {articles.map((a, i) => (
                  <li key={a.slug} style={{ "--i": i % 3 } as CSSProperties}>
                  <Link
                    to={loc(`/blog/${a.slug}`)}
                    className="group hover-lift flex h-full flex-col overflow-hidden rounded-3xl border bg-card"
                  >
                    {a.heroImage && (
                      <div className="aspect-[16/9] overflow-hidden">
                        <img
                          src={a.heroImage}
                          alt={a.heroAlt || a.title}
                          loading="lazy"
                          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                        />
                      </div>
                    )}
                    <div className="p-6 space-y-3">
                      <div className="text-sm font-medium text-[var(--color-lagoon)]">
                        {a.cluster}
                      </div>
                      <h2 className="text-xl font-bold line-clamp-2 group-hover:text-primary transition-colors">
                        {a.title}
                      </h2>
                      <p className="text-sm text-muted-foreground line-clamp-3">
                        {a.description}
                      </p>
                      <div className="flex items-center justify-between text-xs text-muted-foreground pt-2">
                        <time dateTime={a.datePublished}>{a.datePublished}</time>
                        <span>{a.readingMinutes} min</span>
                      </div>
                    </div>
                  </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
