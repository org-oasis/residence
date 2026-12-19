import { BLOG_ARTICLES } from "./blog-data.generated";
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
