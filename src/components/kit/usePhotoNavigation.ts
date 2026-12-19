import { useRef, type KeyboardEvent, type PointerEvent } from "react";

const SWIPE_PX = 40;
type Point = { x: number; y: number };

/** A vertical or diagonal drag belongs to scrolling, even if it travels far. */
export function photoSwipeStep(from: Point, to: Point, rtl: boolean): -1 | 0 | 1 {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  if (Math.abs(dx) < SWIPE_PX || Math.abs(dx) <= Math.abs(dy)) return 0;
  return (dx < 0) !== rtl ? 1 : -1;
}

export function usePhotoNavigation(step: (offset: -1 | 1) => void, rtl: boolean) {
  const start = useRef<(Point & { pointerId: number }) | null>(null);

  function cancel(event: PointerEvent<HTMLElement>) {
    if (start.current?.pointerId === event.pointerId) start.current = null;
  }

  return {
    onKeyDown(event: KeyboardEvent<HTMLElement>) {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      step((event.key === "ArrowRight") !== rtl ? 1 : -1);
    },
    onPointerDown(event: PointerEvent<HTMLElement>) {
      if (!event.isPrimary || event.button !== 0) return;
      if (event.target instanceof Element && event.target.closest("button, a")) return;
      start.current = { x: event.clientX, y: event.clientY, pointerId: event.pointerId };
      event.currentTarget.setPointerCapture(event.pointerId);
    },
    onPointerUp(event: PointerEvent<HTMLElement>) {
      const from = start.current;
      if (from?.pointerId !== event.pointerId) return;
      start.current = null;
      const offset = photoSwipeStep(from, { x: event.clientX, y: event.clientY }, rtl);
      if (offset) step(offset);
    },
    onPointerCancel: cancel,
    onLostPointerCapture: cancel,
  };
}
