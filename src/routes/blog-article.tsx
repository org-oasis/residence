import type { CSSProperties } from "react";
import { Link, useLoaderData } from "react-router";
import type { LoaderFunctionArgs, MetaFunction } from "react-router";
import { ArrowLeft } from "@/components/icons";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useLanguage } from "@/contexts/LanguageContext";
import {
  dictFor,
  isLang,
  DEFAULT_LANG,
  useLocalizedHref,
  type Lang,
} from "@/lib/i18n";
import { articleTitle, buildMeta, SITE_URL } from "@/lib/seo";
import {
  buildArticleSchema,
  buildBreadcrumbList,
} from "@/lib/jsonld";
import { loadBlogArticle } from "@/lib/blog.server";
import { clusterLabel } from "@/lib/blog-clusters";

/**
 * The loader serializes only the selected article, including its body, for
 * both the prerendered document and client navigation.
 */
export async function loader({ params }: LoaderFunctionArgs) {
  const lang: Lang = isLang(params.lang) ? params.lang : DEFAULT_LANG;
  const data = await loadBlogArticle(params.slug ?? "", lang);
  if (!data) throw new Response(null, { status: 404 });
  return data;
}

export const meta: MetaFunction<typeof loader> = ({ params, loaderData }) => {
  const lang: Lang = isLang(params.lang) ? params.lang : DEFAULT_LANG;
  if (!loaderData) return [];
  const { article } = loaderData;
  const t = dictFor(lang);
  const url = `${SITE_URL}/${lang}/blog/${article.slug}`;
  const jsonLd = [
    buildBreadcrumbList([
      { name: t.nav.home, url: `/${lang}` },
      { name: t.nav.blog, url: `/${lang}/blog` },
      { name: article.title, url: `/${lang}/blog/${article.slug}` },
    ]),
    buildArticleSchema({
      url,
      headline: article.title,
      description: article.description,
      image: article.heroImage || "/og/og-home.png",
      datePublished: article.datePublished,
      dateModified: article.dateModified,
      inLanguage: { fr: "fr-FR", en: "en-US", ar: "ar-DZ" }[lang],
      keywords: article.keywords,
    }),
  ];
  return buildMeta({
    lang,
    pathname: `/blog/${article.slug}`,
    title: articleTitle(article.title, [t.seo.blogArticleSuffix, t.seo.brandSuffix]),
    description: article.description,
    image: article.ogImage || "/og/og-home.png",
    type: "article",
    jsonLd,
  });
};

export default function BlogArticle() {
  const { t, language } = useLanguage();
  const loc = useLocalizedHref();
  const { article, bodyHtml } = useLoaderData<typeof loader>();

  return (
    <div className="min-h-screen flex flex-col overflow-x-clip">
      <span className="read-progress" aria-hidden="true" />
      <Navbar />
      <main id="main-content" tabIndex={-1} className="flex-1 pt-28 pb-20">
        <article className="container max-w-3xl">
          <Link viewTransition
            to={loc("/blog")}
            className="text-link mb-8 inline-flex items-center gap-1.5 text-sm"
          >
            <ArrowLeft className="h-4 w-4 rtl:-scale-x-100" aria-hidden="true" />
            {t.nav.blog}
          </Link>

          <header className="mb-8">
            <div className="chip mb-4 enter-rise" style={{ "--i": 0 } as CSSProperties}>
              {clusterLabel(article.cluster, language)}
            </div>
            <h1 className="phero__title article-title mb-5 enter-lift" style={{ "--i": 1 } as CSSProperties}>
              {article.title}
            </h1>
            <p className="lead mb-5 enter-rise" style={{ "--i": 2 } as CSSProperties}>
              {article.description}
            </p>
            <div className="flex items-center gap-4 text-sm text-muted-foreground enter-rise" style={{ "--i": 3 } as CSSProperties}>
              <time dateTime={article.datePublished}>
                {article.datePublished}
              </time>
              <span>·</span>
              <span>
                {article.readingMinutes} min {t.blog.readingTime}
              </span>
            </div>
          </header>

          {article.heroImage && (
            <img
              src={article.heroImage}
              alt={article.heroAlt || article.title}
              className="mb-12 aspect-[16/9] w-full rounded-3xl object-cover"
              loading="eager"
              fetchPriority="high"
            />
          )}

          <div
            className={
              language === "ar" ? "prose-oasis prose-oasis-rtl" : "prose-oasis"
            }
            dangerouslySetInnerHTML={{ __html: bodyHtml }}
          />
        </article>
      </main>
      <Footer />
    </div>
  );
}
