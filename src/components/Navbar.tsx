import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Link, useLocation } from "react-router";
import { Menu, X } from "@/components/icons";
import { cn } from "@/lib/utils";
import LanguageSelector from "./LanguageSelector";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import { useLocalizedHref } from "@/lib/i18n";

/** Scroll subscription wired into useSyncExternalStore. Module-scope so identity is stable across renders. */
function subscribeScroll(onChange: () => void): () => void {
  window.addEventListener("scroll", onChange, { passive: true });
  return () => window.removeEventListener("scroll", onChange);
}
function getScrollSnapshot(): boolean {
  return window.scrollY > 20;
}
function getServerSnapshot(): boolean {
  return false;
}

const menuAriaLabels = {
  fr: { open: "Ouvrir le menu", close: "Fermer le menu" },
  en: { open: "Open menu", close: "Close menu" },
  ar: { open: "فتح القائمة", close: "إغلاق القائمة" },
} as const;

/** Scroll distance (px) under which the bar never hides, and the jitter it ignores. */
const HIDE_AFTER = 160;
const SCROLL_JITTER = 8;

/**
 * Site header. `overlay` is for a page that opens on a full-bleed photograph
 * (the home page): the bar starts transparent with light text over the photo,
 * then turns solid once the page scrolls. On every page the bar slides away
 * while reading down and comes back on the way up or on keyboard focus.
 */
export default function Navbar({ overlay = false }: { overlay?: boolean }) {
  const { t, language } = useLanguage();
  const loc = useLocalizedHref();
  const { key: locationKey } = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [previousLocationKey, setPreviousLocationKey] = useState(locationKey);
  if (locationKey !== previousLocationKey) {
    setPreviousLocationKey(locationKey);
    setMobileMenuOpen(false);
  }
  const menuButton = useRef<HTMLButtonElement>(null);
  // React's official pattern for subscribing to a browser API (window scroll position).
  // Handles SSR, hydration, and scroll restoration timing without any setTimeout/RAF hack.
  // https://react.dev/reference/react/useSyncExternalStore#subscribing-to-a-browser-api
  const scrolled = useSyncExternalStore(subscribeScroll, getScrollSnapshot, getServerSnapshot);
  const [hidden, setHidden] = useState(false);
  const onPhoto = overlay && !scrolled && !mobileMenuOpen;

  useEffect(() => {
    // Match the md breakpoint used by the desktop and mobile menu styles.
    const desktop = window.matchMedia("(min-width: 48rem)");
    function closeOnDesktop(event: MediaQueryListEvent) {
      if (event.matches) setMobileMenuOpen(false);
    }
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      setMobileMenuOpen(false);
      menuButton.current?.focus();
    }
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [mobileMenuOpen]);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - last) < SCROLL_JITTER) return;
      setHidden(y > last && y > HIDE_AFTER);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const navLinks = [
    { name: t.nav.home, path: loc("/") },
    { name: t.nav.apartments, path: loc("/apartments") },
    { name: t.nav.attractions, path: loc("/attractions") },
    { name: t.nav.reglement, path: loc("/reglement") },
    { name: t.nav.contact, path: loc("/contact") },
  ];

  return <header
    className={cn(
      "fixed inset-x-0 top-0 z-50 py-3 transition-[background-color,box-shadow,translate,color] duration-300 ease-out md:py-4",
      scrolled || mobileMenuOpen ? "bg-background/85 backdrop-blur-lg shadow-sm" : "bg-transparent",
      onPhoto ? "text-shell" : "text-foreground",
      hidden && !mobileMenuOpen ? "-translate-y-full focus-within:translate-y-0" : "translate-y-0",
    )}
    data-on-photo={onPhoto ? "" : undefined}
    dir={language === "ar" ? "rtl" : "ltr"}>
      {/* No flex-row-reverse here: the header already carries dir="rtl", so the
          flex axis is flipped by the document direction. Reversing on top of it
          cancelled the flip and left the Arabic header reading left-to-right. */}
      <nav className="container flex items-center gap-4">
        {/* Zone de début (gauche en LTR, droite en RTL) : logo, équilibre la zone de fin via flex-1 */}
        <div className="flex items-center flex-1">
          <Link viewTransition to={loc("/")} className="flex items-center">
            <img
              src="/assets/logo.avif"
              alt="Résidence Oasis"
              width={40}
              height={40}
              className="h-10 w-10 rounded-full"
            />
          </Link>
        </div>

        {/* Zone centrale : navigation desktop centrée */}
        {/* gap-* is direction-agnostic, unlike space-x-* which needs space-x-reverse in RTL */}
        <ul className="hidden md:flex items-center justify-center gap-8">
          {navLinks.map(link => <li key={link.name} className="relative">
              <Link viewTransition to={link.path} className={cn(
                "font-medium transition-colors after:absolute after:-bottom-1 after:inset-x-0 after:h-0.5 after:origin-[var(--underline-from)] after:scale-x-0 after:transition-transform after:duration-300 hover:after:scale-x-100 focus-visible:after:scale-x-100 [--underline-from:left] rtl:[--underline-from:right]",
                onPhoto ? "hover:text-sun after:bg-sun" : "hover:text-primary after:bg-primary",
              )}>
                {link.name}
              </Link>
            </li>)}
        </ul>

        {/* Zone de fin : sélecteur de langue + burger mobile (flex-1 pour équilibrer la zone de début) */}
        <div className="flex items-center justify-end flex-1 gap-2">
          <LanguageSelector />
          <div className="md:hidden">
            <Button
              ref={menuButton}
              variant="ghost"
              size="icon"
              onClick={() => setMobileMenuOpen((open) => !open)}
              className="size-11 rounded-full"
              aria-label={mobileMenuOpen ? menuAriaLabels[language].close : menuAriaLabels[language].open}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation"
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </Button>
          </div>
        </div>

        {/* Phone menu: in the same landmark as the bar, and scrolling on its
            own when a short (landscape) screen cannot hold every link. */}
        <div id="mobile-navigation" hidden={!mobileMenuOpen}
          className="absolute inset-x-0 top-full z-40 max-h-[calc(100svh-4.5rem)] overflow-y-auto overscroll-contain border-t border-border bg-card text-card-foreground shadow-lg md:hidden">
          <ul className="container space-y-2 py-4">
            {navLinks.map(link => (
              <li key={link.name}>
                <Link viewTransition
                  to={link.path}
                  className="block py-2 text-lg font-medium transition-colors hover:text-primary"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {link.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </nav>
    </header>;
}
