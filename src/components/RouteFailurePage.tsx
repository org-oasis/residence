import { dictFor, localizedHref, type Lang } from "@/lib/i18n";

const unavailable = {
  fr: {
    title: "Page indisponible",
    description: "Cette page n’a pas pu se charger. Revenez à l’accueil ou contactez-nous pour obtenir de l’aide.",
  },
  en: {
    title: "Page unavailable",
    description: "This page couldn’t load. Return to the home page or contact us for help.",
  },
  ar: {
    title: "الصفحة غير متاحة",
    description: "تعذّر تحميل هذه الصفحة. عد إلى الصفحة الرئيسية أو تواصل معنا للمساعدة.",
  },
};

export function routeFailureMeta(language: Lang, missing = true) {
  const details = missing ? dictFor(language).seo.notFound : unavailable[language];
  return [
    { title: missing ? details.title : `${details.title} | Résidence Oasis` },
    { name: "description", content: details.description },
    { name: "robots", content: "noindex, nofollow" },
  ];
}

/** Native recovery links stay usable if a route's data or JavaScript fails. */
export default function RouteFailurePage({
  language,
  missing = true,
  alternateLanguages = false,
}: {
  language: Lang;
  missing?: boolean;
  alternateLanguages?: boolean;
}) {
  const t = dictFor(language);
  const details = missing ? t.notFound : unavailable[language];

  return (
    <main id="main-content" tabIndex={-1} className="grid min-h-screen place-items-center px-4 py-12">
      <div className="flex w-full max-w-xl flex-col items-center gap-5 rounded-2xl bg-card px-5 py-10 text-center shadow-lg sm:px-10">
        <img src="/assets/logo.avif" alt="Résidence Oasis" width={56} height={56} className="rounded-full" />
        <h1 className="h-section">{details.title}</h1>
        <p className="max-w-md text-muted-foreground">{details.description}</p>
        <div className="flex flex-wrap justify-center gap-3">
          <a href={localizedHref(language, "/")} className="btn btn--sun">
            {t.notFound.returnHome}
          </a>
          {missing ? (
            <a href={localizedHref(language, "/apartments")} className="btn btn--palm">
              {t.nav.apartments}
            </a>
          ) : (
            <a href={localizedHref(language, "/contact")} className="btn btn--palm">
              {t.nav.contact}
            </a>
          )}
        </div>
        {alternateLanguages && (
          <div className="language-links">
            <a href="/en/" lang="en" hrefLang="en" className="text-link">English</a>
            <a href="/ar/" lang="ar" hrefLang="ar" dir="rtl" className="text-link">العربية</a>
          </div>
        )}
      </div>
    </main>
  );
}
