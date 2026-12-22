import { BLOG_ARTICLES } from "./blog-data.generated";
import type { GuideCard } from "@/data/guides";
import { clusterLabel } from "./blog-clusters";
import { getBlogPage } from "./blog-pagination";
import type { Lang } from "./i18n";

const CONTENT = import.meta.glob<{ bodyHtml: string }>("./blog-content/*.ts");

export function loadBlogIndex(lang: Lang, page?: string) {
  return getBlogPage(BLOG_ARTICLES, lang, page);
}

/** Only the selected article is serialized for the browser. */
export async function loadBlogArticle(slug: string, lang: Lang) {
  const article = BLOG_ARTICLES.find((entry) => entry.slug === slug && entry.lang === lang);
  const load = CONTENT[`./blog-content/${slug}.${lang}.ts`];
  if (!article || !load) return null;

  const { bodyHtml } = await load();
  return { article, bodyHtml };
}

/** How many guides close an article. */
const RELATED_COUNT = 3;

/**
 * The guides that follow an article in its own topic, read as a ring: each one
 * points at the next three, so every article is linked from three others.
 */
export function relatedGuides(lang: Lang, slug: string): GuideCard[] {
  const article = BLOG_ARTICLES.find((entry) => entry.slug === slug && entry.lang === lang);
  if (!article) return [];
  const topic = clusterLabel(article.cluster, lang);
  const ring = BLOG_ARTICLES.filter((entry) => entry.lang === lang && clusterLabel(entry.cluster, lang) === topic).map(
    (entry) => entry.slug,
  );
  const start = ring.indexOf(slug) + 1;
  const next = [...ring.slice(start), ...ring.slice(0, start - 1)].slice(0, RELATED_COUNT);
  return loadGuides(lang, next);
}

/** Algeria writes its months "جويلية", "أوت": the region matters in Arabic. */
const DATE_LOCALE: Record<Lang, string> = { fr: "fr-FR", en: "en-GB", ar: "ar-DZ" };

/** An article date in words. Written at build time, so the page and the browser agree. */
export function formatArticleDate(isoDate: string, lang: Lang): string {
  return new Intl.DateTimeFormat(DATE_LOCALE[lang], { dateStyle: "long", timeZone: "UTC" }).format(new Date(isoDate));
}

/** The listed guides in the visitor's language, in the listed order. */
export function loadGuides(lang: Lang, slugs: readonly string[]): GuideCard[] {
  return slugs.flatMap((slug) => {
    const article = BLOG_ARTICLES.find((entry) => entry.slug === slug && entry.lang === lang);
    if (!article) return [];
    const { title, heroImage, readingMinutes, cluster } = article;
    return [{ slug, title, heroImage, readingMinutes, cluster }];
  });
}
