import type { Config } from "@react-router/dev/config";
import { sitemapRoutes } from "./scripts/sitemap-routes.mjs";

export default {
  appDirectory: "src",
  ssr: false,
  prerender: ["/", ...sitemapRoutes().map(({ path }) => path)],
} satisfies Config;
