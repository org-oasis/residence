import { Link, redirect, useLoaderData } from "react-router";
import type { LoaderFunctionArgs, MetaFunction } from "react-router";
import type { CSSProperties } from "react";
import Navbar from "@/components/Navbar";
import PageHero from "@/components/kit/PageHero";
import Footer from "@/components/Footer";
import { useLanguage } from "@/contexts/LanguageContext";
import {
  dictFor,
  isLang,
  localizedHref,
  DEFAULT_LANG,
  useLocalizedHref,
  type Lang,
} from "@/lib/i18n";
import { buildMeta, fitTitle, HOME_CARD, SITE_URL } from "@/lib/seo";
import { buildBreadcrumbList, buildBlogSchema } from "@/lib/jsonld";
import { loadBlogIndex } from "@/lib/blog.server";
import { blogIndexPath } from "@/lib/blog-pagination";
import { clusterLabel } from "@/lib/blog-clusters";
import { formatNumber } from "@/components/home/format";

/** Rusica Park from the air, beside the residence: the leisure the guides are about. */
const HERO_PHOTO = "/assets/COMMON/01.avif";
const PAGE_LABELS = {
  fr: { nav: "Pages du blog", page: "Page", previous: "Page précédente", next: "Page suivante" },
  en: { nav: "Blog pages", page: "Page", previous: "Previous page", next: "Next page" },
  ar: { nav: "صفحات المدونة", page: "الصفحة", previous: "الصفحة السابقة", next: "الصفحة التالية" },
};

export function loader({ params }: LoaderFunctionArgs) {
  const lang = isLang(params.lang) ? params.lang : DEFAULT_LANG;
  if (params.page === "1") return redirect(localizedHref(lang, blogIndexPath(1)));
  const data = loadBlogIndex(lang, params.page);
  if (!data) throw new Response(null, { status: 404 });
  return data;
}

export { shouldRevalidate } from "@/lib/revalidate";

export const meta: MetaFunction<typeof loader> = ({ params, loaderData }) => {
  if (!loaderData) return [];
  const lang: Lang = isLang(params.lang) ? params.lang : DEFAULT_LANG;
  const t = dictFor(lang);
  const { articles, page } = loaderData;
  const pathname = blogIndexPath(page);
  const pageLabel = `${PAGE_LABELS[lang].page} ${formatNumber(lang, page)}`;
  const title = page === 1 ? t.seo.blog.title : fitTitle(`${t.seo.blog.name}, ${pageLabel}`, [t.seo.brandSuffix]);
  const description = page === 1 ? t.seo.blog.description : `${t.seo.blog.description} — ${pageLabel}`;
  return buildMeta({
    lang,
    pathname,
    title,
    description,
    jsonLd: [
      buildBreadcrumbList([
        { name: t.nav.home, url: `/${lang}` },
        { name: t.nav.blog, url: `/${lang}/blog` },
        ...(page > 1 ? [{ name: pageLabel, url: `/${lang}${pathname}` }] : []),
      ]),
      buildBlogSchema(
        `${SITE_URL}/${lang}${pathname}`,
        articles.map((a) => ({
          url: `${SITE_URL}/${lang}/blog/${a.slug}`,
          headline: a.title,
          description: a.description,
          image: a.heroImage || HOME_CARD,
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
  const { articles, page, pageCount } = useLoaderData<typeof loader>();
  const pageLabel = `${PAGE_LABELS[language].page} ${formatNumber(language, page)}`;

  return (
    <div className="min-h-screen flex flex-col overflow-x-clip">
      <Navbar />
      <main id="main-content" tabIndex={-1} className="flex-1">
        <PageHero
          title={page === 1 ? t.blog.title : `${t.blog.title} — ${pageLabel}`}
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
                          width={640}
                          height={360}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                        />
                      </div>
                    )}
                    <div className="p-6 space-y-3">
                      <div className="text-sm font-medium text-primary">
                        {clusterLabel(a.cluster, language)}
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
            {pageCount > 1 && <BlogPagination lang={language} page={page} pageCount={pageCount} />}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}

function BlogPagination({ lang, page, pageCount }: { lang: Lang; page: number; pageCount: number }) {
  const labels = PAGE_LABELS[lang];
  const pageHref = (number: number) => localizedHref(lang, blogIndexPath(number));

  return (
    <nav aria-label={labels.nav} className="mt-12 border-t border-border pt-8">
      <div className="mb-4 flex justify-center gap-5">
        {page > 1 && (
          <Link to={pageHref(page - 1)} rel="prev" className="text-link inline-flex min-h-11 items-center">
            {labels.previous}
          </Link>
        )}
        {page < pageCount && (
          <Link to={pageHref(page + 1)} rel="next" className="text-link inline-flex min-h-11 items-center">
            {labels.next}
          </Link>
        )}
      </div>
      <ul className="flex flex-wrap justify-center gap-2">
        {Array.from({ length: pageCount }, (_, index) => index + 1).map((number) => {
          const label = formatNumber(lang, number);
          const current = number === page;
          return (
            <li key={number}>
              <Link
                to={pageHref(number)}
                aria-label={`${labels.page} ${label}`}
                aria-current={current ? "page" : undefined}
                className={`grid size-11 place-items-center rounded-full border text-sm font-semibold tabular-nums ${
                  current ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:border-primary hover:text-primary"
                }`}
              >
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
