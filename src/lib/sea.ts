import { useEffect } from "react";
import { useLocation } from "react-router";

/**
 * The sea across the site: the wave bands between sections, the hero suns and
 * the drawn beaches. A loop runs only while its element is on screen
 * (`data-live`), so a long page costs what one screen costs. Under reduced
 * motion the CSS never starts them at all.
 */

/** What the loops are bound to: drawn pieces (`[data-sea]`) and every stacked block. */
const SEA_TARGETS = "[data-sea], main section, main > div, body footer";

let shared: IntersectionObserver | null = null;

function observer(): IntersectionObserver {
  shared ??= new IntersectionObserver(
    (entries) => {
      for (const entry of entries) entry.target.toggleAttribute("data-live", entry.isIntersecting);
    },
    { rootMargin: "120px 0px" },
  );
  return shared;
}

/**
 * Mount once, in the layout: binds every loop of the current page to its
 * visibility, again after each navigation.
 */
export function useSea(): void {
  const { pathname } = useLocation();

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const io = observer();
    const targets = [...document.querySelectorAll<HTMLElement>(SEA_TARGETS)];
    for (const target of targets) io.observe(target);
    return () => {
      for (const target of targets) {
        io.unobserve(target);
        target.removeAttribute("data-live");
      }
    };
  }, [pathname]);
}
