import type { Config } from "@react-router/dev/config";
import { allApartments } from "./src/data/appData";
import { BLOG_ARTICLES } from "./src/lib/blog-data.generated";
import { getBlogIndexPaths } from "./src/lib/blog-pagination";
import { LOCALES } from "./src/lib/locales";

const STATIC_PATHS = ["", "/apartments", "/attractions", "/restaurants", "/gallery", "/contact", "/reglement", "/a-propos"];
const LEGAL_SLUGS = ["mentions-legales", "confidentialite", "conditions"] as const;
const LEGAL_PATHS = LEGAL_SLUGS.map((s) => `/legal/${s}`);
const APT_PATHS = allApartments.map((a) => `/apartments/${a.slug}`);

export default {
  appDirectory: "src",
  ssr: false,
  async prerender() {
    const baseLocalized = LOCALES.flatMap((lang) =>
      [...STATIC_PATHS, ...APT_PATHS, ...LEGAL_PATHS].map((p) => `/${lang}${p}`),
    );
    const blogArticles = BLOG_ARTICLES.map(
      (a) => `/${a.lang}/blog/${a.slug}`,
    );
    const blogIndexes = getBlogIndexPaths(BLOG_ARTICLES).map(({ path }) => path);
    return ["/", ...baseLocalized, ...blogIndexes, ...blogArticles].map((pathname) =>
      pathname.endsWith("/") ? pathname : `${pathname}/`,
    );
  },
} satisfies Config;
