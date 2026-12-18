
import { useEffect } from "react";
import { Link, useLocation } from "react-router";
import type { MetaFunction } from "react-router";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PageHero from "@/components/kit/PageHero";
import { Home } from "@/components/icons";
import { useLanguage } from "@/contexts/LanguageContext";
import { log } from "@/lib/logger";
import { dictFor, isLang, DEFAULT_LANG, useLocalizedHref, type Lang } from "@/lib/i18n";
import { buildMeta } from "@/lib/seo";

export const meta: MetaFunction = ({ params }) => {
  const lang: Lang = isLang(params.lang) ? params.lang : DEFAULT_LANG;
  const t = dictFor(lang);
  return buildMeta({
    lang,
    pathname: "/404",
    title: t.seo.notFound.title,
    description: t.seo.notFound.description,
    noindex: true,
  });
};

const NotFound = () => {
  const { t } = useLanguage();
  const location = useLocation();
  const loc = useLocalizedHref();

  useEffect(() => {
    log.warn("404: non-existent route", { pathname: location.pathname });
  }, [location.pathname]);

  return (
    <div className="min-h-screen flex flex-col overflow-x-clip">
      <Navbar overlay />
      <main className="flex-1">
        <PageHero
          title={t.notFound.title}
          lead={t.notFound.description}
          chips={["404"]}
          actions={
            <>
              <Link viewTransition to={loc("/")} className="btn btn--sun press">
                <Home className="h-5 w-5" aria-hidden="true" />
                {t.notFound.returnHome}
              </Link>
              <Link viewTransition to={loc("/apartments")} className="btn btn--glass press">
                {t.nav.apartments}
              </Link>
            </>
          }
        />
      </main>
      <Footer />
    </div>
  );
};

export default NotFound;
