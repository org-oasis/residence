// Static subpath imports so the lazy chunk carries only what the ruler uses.
import { animate } from "animejs/animation";
import { createDrawable } from "animejs/svg";

interface RulerParts {
  line: SVGPathElement;
  dots: SVGCircleElement[];
  stops: HTMLElement[];
  /** Where each stop sits along the line, 0 to 1. */
  positions: number[];
  rtl: boolean;
}

/** Length of the drawing of the whole line, in ms. */
const DRAW_MS = 1600;

/**
 * Draws the distance ruler down from the residence, dropping each stop as
 * the line reaches it. Returns a function that jumps every part to its end.
 * Loaded by HomeWhere only once the ruler comes into view.
 */
export function drawRuler({ line, dots, stops, positions, rtl }: RulerParts): () => void {
  const [drawable] = createDrawable(line);
  const shift = rtl ? 10 : -10;
  const animations = [animate(drawable, { draw: ["0 0", "0 1"], duration: DRAW_MS, ease: "inOut(2)" })];
  positions.forEach((p, i) => {
    const delay = p * DRAW_MS * 0.9;
    animations.push(
      animate(dots[i], { opacity: [0, 1], scale: [0, 1], duration: 520, delay, ease: "out(3)" }),
      animate(stops[i], { opacity: [0, 1], x: [shift, 0], duration: 700, delay: delay + 80, ease: "out(3)" }),
    );
  });
  return () => animations.forEach((a) => a.complete());
}
