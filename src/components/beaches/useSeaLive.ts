import { useEffect, type RefObject } from "react";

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
 * The sea moves only where it can be seen. Every `[data-sea]` element under
 * `root` gets `data-live` while it is on screen, and CSS runs its loops only
 * then. Before hydration, and without scripting, the loops rest on their
 * first frame, which is a finished picture.
 */
export function useSeaLive(root: RefObject<HTMLElement | null>): void {
  useEffect(() => {
    const element = root.current;
    if (!element || typeof IntersectionObserver === "undefined") return;
    const io = observer();
    const targets = [
      ...(element.hasAttribute("data-sea") ? [element] : []),
      ...element.querySelectorAll<HTMLElement>("[data-sea]"),
    ];
    for (const target of targets) io.observe(target);
    return () => {
      for (const target of targets) io.unobserve(target);
    };
  }, [root]);
}
