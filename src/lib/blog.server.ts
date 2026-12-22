import { BLOG_ARTICLES } from "./blog-data.generated";
import type { GuideCard } from "@/data/guides";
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

/** The listed guides in the visitor's language, in the listed order. */
export function loadGuides(lang: Lang, slugs: readonly string[]): GuideCard[] {
  return slugs.flatMap((slug) => {
    const article = BLOG_ARTICLES.find((entry) => entry.slug === slug && entry.lang === lang);
    if (!article) return [];
    const { title, description, heroImage, heroAlt, readingMinutes, cluster } = article;
    return [{ slug, title, description, heroImage, heroAlt, readingMinutes, cluster }];
  });
}
