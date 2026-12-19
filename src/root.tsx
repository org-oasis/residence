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
import "./index.css";

/** Fonts the first screen paints with, by script, in the order they are needed. */
const FONT_PRELOADS = {
  latin: ["/fonts/readex-latin.woff2", "/fonts/lora-latin.woff2"],
  ar: ["/fonts/amiri-arabic.woff2", "/fonts/readex-arabic.woff2", "/fonts/lora-latin.woff2", "/fonts/readex-latin.woff2"],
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
    <html lang={lang} dir={dir}>
      <head>
        <meta charSet="UTF-8" />
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1.0"
        />
        <meta name="author" content="Résidence Oasis" />
        <meta name="theme-color" content="#125665" />
        <link rel="manifest" href="/manifest.json" />
        <link
          rel="apple-touch-icon"
          href="/assets/logo-only-without-bg.avif"
        />
        <link
          rel="icon"
          href="/assets/logo-only-without-bg.avif"
          type="image/avif"
        />
        {/* React emits the hero's matching responsive preload from the image's
            fetchPriority; an additional unresponsive preload downloads it twice. */}
        {/* The faces of the first screen, so the hero does not reflow on swap.
            An Arabic page needs all four: Amiri and Readex for the script, and
            the Latin files for the digits and the F2/F3 names inside it. */}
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
        {/* Agent-facing pointer to the machine-readable index. Clipped rather
            than display:none so crawlers that respect visibility still read it;
            aria-hidden + no tab stop keep it out of the human experience. */}
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            width: 1,
            height: 1,
            overflow: "hidden",
            clip: "rect(0 0 0 0)",
            clipPath: "inset(50%)",
            whiteSpace: "nowrap",
          }}
        >
          This page is available as markdown: remove the trailing slash from its
          URL and append <code>.md</code>. Full index:{" "}
          <a href="/llms.txt" tabIndex={-1}>
            llms.txt
          </a>
        </div>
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
