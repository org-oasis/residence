import {
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  isRouteErrorResponse,
  useLocation,
  useRouteError,
  type MetaFunction,
} from "react-router";
import RouteFailurePage, { routeFailureMeta } from "@/components/RouteFailurePage";
import { dictFor, dirFor, isLang, DEFAULT_LANG, type Lang } from "@/lib/i18n";
import { FIRST_LOAD_SCRIPT } from "@/lib/loading-screen";
import { AGENT_LINKS } from "@/lib/agent-links";
import { ANALYTICS_CONFIG, ANALYTICS_SCRIPT } from "@/lib/web-analytics";
import "./index.css";

/** Fonts the first screen paints with, by script, in the order they are needed. */
const FONT_PRELOADS = {
  latin: ["/fonts/barlow-condensed-600-latin.woff2", "/fonts/barlow-500-latin.woff2", "/fonts/barlow-700-latin.woff2"],
  ar: ["/fonts/naskh-700-arabic.woff2", "/fonts/naskh-500-arabic.woff2", "/fonts/barlow-condensed-600-latin.woff2", "/fonts/barlow-500-latin.woff2", "/fonts/barlow-700-latin.woff2"],
} as const;

/** Anchor target rendered by each route, available before hydration. */
const MAIN_CONTENT_ID = "main-content";

function langFromPath(pathname: string): Lang | undefined {
  const [, lang] = pathname.split("/", 2);
  return isLang(lang) ? lang : undefined;
}

export const meta: MetaFunction = ({ error, location }) =>
  error ? routeFailureMeta(langFromPath(location.pathname) ?? DEFAULT_LANG, isMissing(error)) : [];

function isMissing(error: unknown): boolean {
  return isRouteErrorResponse(error) && error.status === 404;
}

export function Layout({ children }: { children: React.ReactNode }) {
  const { pathname } = useLocation();
  const routeLanguage = langFromPath(pathname);
  const lang = routeLanguage ?? DEFAULT_LANG;
  const dir = dirFor(lang);
  const t = dictFor(lang);

  return (
    // The script below sets `data-loading` here before React starts.
    <html lang={lang} dir={dir} suppressHydrationWarning>
      <head>
        <meta charSet="UTF-8" />
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1.0"
        />
        {/* GitHub Pages sends no security header: this is the part a page can set itself. */}
        <meta httpEquiv="Content-Security-Policy" content="base-uri 'self'; object-src 'none'; form-action 'self'" />
        {routeLanguage && <script dangerouslySetInnerHTML={{ __html: FIRST_LOAD_SCRIPT }} />}
        <meta name="author" content="Résidence Oasis" />
        <meta name="theme-color" content="#125665" />
        <link rel="manifest" href="/manifest.json" />
        <link rel="icon" href="/favicon.ico" sizes="48x48" />
        <link rel="icon" href="/icon-192.png" type="image/png" sizes="192x192" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        {AGENT_LINKS.map((link) => <link key={link.href} {...link} />)}
        {/* React emits the hero's matching responsive preload from the image's
            fetchPriority; an additional unresponsive preload downloads it twice. */}
        {/* The faces of the first screen, so the hero does not reflow on swap.
            An Arabic page needs all five: the Naskh for the script, and the
            Latin files for the digits and the F2/F3 names inside it. */}
        {FONT_PRELOADS[lang === "ar" ? "ar" : "latin"].map((href) => (
          <link key={href} rel="preload" as="font" type="font/woff2" href={href} crossOrigin="anonymous" />
        ))}
        {/* A matched child can supply metadata even when the language layout
            displays its fallback. Keep invalid locale URLs out of the index. */}
        {!routeLanguage && pathname !== "/" ? (
          <>
            <title>{t.seo.notFound.title}</title>
            <meta name="description" content={t.seo.notFound.description} />
            <meta name="robots" content="noindex, nofollow" />
          </>
        ) : <Meta />}
        <Links />
        {import.meta.env.PROD && <script type="module" src={ANALYTICS_SCRIPT} data-cf-beacon={ANALYTICS_CONFIG} />}
      </head>
      <body>
        {/* Parked off-screen rather than hidden so screen readers still announce it;
            start-* keeps it on the correct side once the document flips to RTL. */}
        <a
          href={`#${MAIN_CONTENT_ID}`}
          className="fixed top-3 start-[-100vw] z-[100] rounded-md bg-white px-4 py-2 text-sm font-medium text-foreground shadow-lg focus:start-3"
        >
          {t.a11y.skipToContent}
        </a>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function Root() {
  return <Outlet />;
}

export function ErrorBoundary() {
  const error = useRouteError();
  const { pathname } = useLocation();
  return <RouteFailurePage language={langFromPath(pathname) ?? DEFAULT_LANG} missing={isMissing(error)} />;
}
