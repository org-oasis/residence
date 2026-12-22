import { useEffect, useLayoutEffect, useRef } from "react";
import { animate } from "motion/mini";
import { MOTION } from "@/lib/motion-tokens";

const reducedMotion = "(prefers-reduced-motion: reduce)";

/** Keep the remaining apartment photos visually connected when the grid reflows. */
export function useCatalogMotion() {
  const grid = useRef<HTMLUListElement>(null);
  const before = useRef<Map<string, DOMRect> | null>(null);
  const running = useRef<ReturnType<typeof animate>[]>([]);

  const cancel = () => {
    for (const animation of running.current) animation.cancel();
    running.current = [];
  };

  useEffect(() => {
    const preference = window.matchMedia(reducedMotion);
    const onChange = () => { if (preference.matches) cancel(); };
    preference.addEventListener("change", onChange);
    return () => {
      preference.removeEventListener("change", onChange);
      cancel();
    };
  }, []);

  useLayoutEffect(() => {
    const previous = before.current;
    before.current = null;
    if (!previous) return;

    cancel();
    if (window.matchMedia(reducedMotion).matches) return;
    const list = grid.current;
    if (!list) return;

    // The direction reflects how each card moved, but travel stays inside
    // its own grid gutter so new rows never slide over neighboring content.
    const { rowGap, columnGap } = getComputedStyle(list);
    const maxX = parseFloat(columnGap) * 0.4;
    const maxY = parseFloat(rowGap) * 0.4;
    const cards = list.querySelectorAll<HTMLElement>("[data-apartment-id]");
    const visible = Array.from(cards, (card) => ({ card, rect: card.getBoundingClientRect() }))
      .filter(({ rect }) => rect.bottom > 0 && rect.top < window.innerHeight);
    running.current = visible.flatMap(({ card, rect }) => {
      const old = previous.get(card.dataset.apartmentId ?? "");
      if (!old) return [animate(card, { opacity: [0.68, 1] }, { duration: MOTION.duration.fast })];
      const x = Math.max(-maxX, Math.min(maxX, old.left - rect.left));
      const y = Math.max(-maxY, Math.min(maxY, old.top - rect.top));
      if (Math.abs(x) + Math.abs(y) < 1) return [];
      return [animate(card, { transform: [`translate(${x}px, ${y}px)`, "translate(0, 0)"] }, {
        duration: MOTION.duration.normal,
        ease: MOTION.ease,
      })];
    });
  });

  const change = (update: () => void) => {
    if (!window.matchMedia(reducedMotion).matches) {
      const cards = grid.current?.querySelectorAll<HTMLElement>("[data-apartment-id]") ?? [];
      before.current = new Map(Array.from(cards, (card) => [card.dataset.apartmentId ?? "", card.getBoundingClientRect()]));
    }
    update();
  };

  return { grid, change };
}
