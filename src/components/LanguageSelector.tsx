import { useSyncExternalStore } from "react";
import { Link, useLocation } from "react-router";
import { useLanguage } from "@/contexts/LanguageContext";
import { rememberLanguage, type Lang } from "@/lib/i18n";

interface Language {
  code: Lang;
  name: string;
  label: string;
}

const languages: Language[] = [
  { code: "fr", name: "Français", label: "FR" },
  { code: "en", name: "English", label: "EN" },
  { code: "ar", name: "العربية", label: "عربي" },
];

const subscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

export default function LanguageSelector() {
  const { language } = useLanguage();
  const { pathname, search, hash } = useLocation();
  const path = pathname.replace(/^\/(fr|en|ar)(\/|$)/, "/");
  // Static HTML has no request query or fragment. Match its links during
  // hydration, then preserve both parts of the visitor's actual URL.
  const hydrated = useSyncExternalStore(subscribe, getClientSnapshot, getServerSnapshot);
  const suffix = hydrated ? search + hash : "";

  return (
    <div className="language-links">
      {languages.map((lang) => (
        <Link
          key={lang.code}
          to={`/${lang.code}${path}${suffix}`}
          lang={lang.code}
          hrefLang={lang.code}
          aria-label={`${lang.label} — ${lang.name}`}
          aria-current={language === lang.code ? "page" : undefined}
          onClick={() => rememberLanguage(lang.code)}
        >
          {lang.label}
        </Link>
      ))}
    </div>
  );
}
