import type { BlogArticle } from "./blog-data.generated";
import { LOCALES, type Lang } from "./locales";

const PAGE_SIZE = 12;

function pageCount(articleCount: number) {
  return Math.max(1, Math.ceil(articleCount / PAGE_SIZE));
}

export function blogIndexPath(page: number) {
  return page === 1 ? "/blog" : `/blog/page/${page}`;
}

/** Shared route inventory for prerendering and the sitemap. */
export function getBlogIndexPaths(articles: readonly Pick<BlogArticle, "lang">[]) {
  return LOCALES.flatMap((lang) => {
    const count = articles.filter((article) => article.lang === lang).length;
    return Array.from({ length: pageCount(count) }, (_, i) => ({
      lang,
      path: `/${lang}${blogIndexPath(i + 1)}`,
    }));
  });
}

export function getBlogPage(articles: readonly BlogArticle[], lang: Lang, requested?: string) {
  if (requested !== undefined && !/^[1-9]\d*$/.test(requested)) return null;
  const page = requested === undefined ? 1 : Number(requested);
  const localized = articles.filter((article) => article.lang === lang);
  const count = pageCount(localized.length);
  if (!Number.isSafeInteger(page) || page > count) return null;

  const start = (page - 1) * PAGE_SIZE;
  const cards = localized
    .sort((a, b) => b.datePublished.localeCompare(a.datePublished) || a.slug.localeCompare(b.slug))
    .slice(start, start + PAGE_SIZE)
    .map(({ slug, title, description, cluster, datePublished, heroImage, heroAlt, readingMinutes }) => ({
      slug, title, description, cluster, datePublished, heroImage, heroAlt, readingMinutes,
    }));

  return { articles: cards, page, pageCount: count };
}
