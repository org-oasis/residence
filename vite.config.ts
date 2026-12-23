import { defineConfig, loadEnv } from "vite";
import { reactRouter } from "@react-router/dev/vite";
import tailwindcss from "@tailwindcss/vite";
import path from "path";
import { TOOL_CARDS } from "./infra/worker/tools.js";
import { validateClientEnv } from "./scripts/client-env.ts";

// Sitemap and robots.txt are generated in the prebuild step by
// scripts/generate-sitemap.mjs, which writes into public/ and is then
// copied into build/client/ by Vite's static asset handling. This replaces
// vite-plugin-sitemap, whose closeBundle hook fired before React Router
// created build/client/ and so crashed the build with ENOENT.

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  validateClientEnv(loadEnv(mode, process.cwd(), "VITE_"));
  return {
    base: "/",
    // The prerendered pages and the browser bundle agree on the copyright year
    // they were built with; the footer then moves to the visitor's year.
    // The browser offers the tools of the MCP server (src/lib/agent-tools.ts).
    define: {
      "import.meta.env.VITE_BUILD_YEAR": JSON.stringify(String(new Date().getFullYear())),
      __AGENT_TOOLS__: JSON.stringify(TOOL_CARDS),
    },
    // Listen on every interface so a phone on the same Wi-Fi can open the
    // site at http://<laptop IP>:5173 (Vite prints it as "Network").
    server: {
      host: true,
      port: 5173,
      strictPort: true,
      watch: { ignored: [path.resolve(import.meta.dirname, "build")] },
    },
    // Discovering the deferred calendar dependencies on first use reloads the
    // page in a cold dev session. Prebundle them along with shared UI imports.
    optimizeDeps: {
      include: [
        "@daypicker/react",
        "@daypicker/react/locale",
        "@radix-ui/react-dialog",
        "@radix-ui/react-slot",
        "@supabase/supabase-js",
        "class-variance-authority",
        "clsx",
        "date-fns",
        "tailwind-merge",
      ],
    },
    plugins: [tailwindcss(), reactRouter()],
    resolve: {
      alias: {
        "@": path.resolve(import.meta.dirname, "./src"),
      },
    },
  };
});
