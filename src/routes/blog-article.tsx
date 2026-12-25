import { Link, useLoaderData } from "react-router";
import type { LoaderFunctionArgs, MetaFunction } from "react-router";
import { ArrowLeft } from "@/components/icons";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ArticleClose from "@/components/kit/ArticleClose";
import GuideRail from "@/components/kit/GuideRail";
import PageHero from "@/components/kit/PageHero";
import { fill } from "@/components/home/format";
import { useLanguage } from "@/contexts/LanguageContext";
import {
  dictFor,
  isLang,
  DEFAULT_LANG,
  useLocalizedHref,
  type Lang,
} from "@/lib/i18n";
import { articleTitle, buildMeta, HOME_CARD, photoShareImage, SITE_URL } from "@/lib/seo";
import {
  aboutPageUrl,
  buildArticleSchema,
  buildBreadcrumbList,
} from "@/lib/jsonld";
import { formatArticleDate, loadBlogArticle, relatedGuides } from "@/lib/blog.server";
import { clusterLabel } from "@/lib/blog-clusters";

/**
 * The loader serializes only the selected article, including its body, and
 * the cards of three related guides, for both the prerendered document and
 * client navigation.
 */
export async function loader({ params }: LoaderFunctionArgs) {
  const lang: Lang = isLang(params.lang) ? params.lang : DEFAULT_LANG;
  const data = await loadBlogArticle(params.slug ?? "", lang);
  if (!data) throw new Response(null, { status: 404 });
  const { datePublished, dateModified, slug } = data.article;
  return {
    ...data,
    published: formatArticleDate(datePublished, lang),
    updated: dateModified > datePublished ? formatArticleDate(dateModified, lang) : null,
    guides: relatedGuides(lang, slug),
  };
}

export { shouldRevalidate } from "@/lib/revalidate";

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
      image: article.heroImage || HOME_CARD,
      datePublished: article.datePublished,
      dateModified: article.dateModified,
      inLanguage: { fr: "fr-FR", en: "en-US", ar: "ar-DZ" }[lang],
      authorUrl: aboutPageUrl(lang),
      keywords: article.keywords,
    }),
  ];
  return buildMeta({
    lang,
    pathname: `/blog/${article.slug}`,
    title: articleTitle(article.title, [t.seo.blogArticleSuffix, t.seo.brandSuffix]),
    description: article.description,
    image: article.heroImage ? photoShareImage(article.heroImage) : HOME_CARD,
    imageAlt: article.heroAlt || article.title,
    type: "article",
    jsonLd,
  });
};

export default function BlogArticle() {
  const { t, language } = useLanguage();
  const loc = useLocalizedHref();
  const { article, bodyHtml, published, updated, guides } = useLoaderData<typeof loader>();
  const words = t.kit.article;

  return (
    <div className="min-h-screen flex flex-col overflow-x-clip">
      <span className="read-progress" aria-hidden="true" />
      <Navbar />
      <main id="main-content" tabIndex={-1} className="flex-1">
        <PageHero
          image={article.heroImage || undefined}
          imageAlt={article.heroAlt || article.title}
          compact
          chips={[
            { label: words.byline, to: loc("/a-propos") },
            clusterLabel(article.cluster, language),
            fill(t.kit.guides.minutes, { n: article.readingMinutes }),
            fill(words.published, { date: published }),
            ...(updated ? [fill(words.updated, { date: updated })] : []),
          ]}
          title={article.title}
          lead={article.description}
          actions={
            <Link viewTransition to={loc("/blog")} className="btn btn--glass press">
              <ArrowLeft className="rtl:-scale-x-100" aria-hidden="true" />
              {t.nav.blog}
            </Link>
          }
        />
        <section className="kit-section article-body">
          <article className="container max-w-3xl">
            <div
              className="prose-oasis"
              dangerouslySetInnerHTML={{ __html: bodyHtml }}
            />
          </article>
        </section>
        <ArticleClose slug={article.slug} title={article.title} />
        <GuideRail id="next-guides" title={words.guidesTitle} lead={words.guidesLead} guides={guides} />
      </main>
      <Footer />
    </div>
  );
}
