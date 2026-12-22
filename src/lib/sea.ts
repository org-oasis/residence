import { useEffect, useSyncExternalStore } from "react";
import { useLocation } from "react-router";

/**
 * The sea across the site: the wave bands between sections, the hero suns and
 * the drawn beaches. Two rules hold everywhere:
 * - a loop runs only while its element is on screen (`data-live`), so a long
 *   page costs what one screen costs;
 * - one control, in every hero, stops them all
 *   (`html[data-still]`), and the choice follows the visitor from page to page.
 * Under reduced motion the CSS never starts them at all.
 */
const STILL_KEY = "oasis-sea-still";
const listeners = new Set<() => void>();

/** What the loops are bound to: drawn pieces (`[data-sea]`) and every stacked block. */
const SEA_TARGETS = "[data-sea], main section, main > div, body footer";

function readStill(): boolean {
  return typeof document !== "undefined" && document.documentElement.hasAttribute("data-still");
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function setSeaStill(still: boolean): void {
  document.documentElement.toggleAttribute("data-still", still);
  try {
    localStorage.setItem(STILL_KEY, still ? "1" : "0");
  } catch {
    // Private mode or storage disabled: the choice holds for this page only.
  }
  for (const listener of listeners) listener();
}

/** Whether the visitor has stopped the sea. Server render: moving. */
export function useSeaStill(): boolean {
  return useSyncExternalStore(subscribe, readStill, () => false);
}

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
 * Mount once, in the layout: restores the visitor's choice, then binds every
 * loop of the current page to its visibility, again after each navigation.
 */
export function useSea(): void {
  const { pathname } = useLocation();

  useEffect(() => {
    try {
      if (localStorage.getItem(STILL_KEY) === "1") setSeaStill(true);
    } catch {
      // Storage unavailable: the sea moves, and the control still stops it.
    }
  }, []);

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
