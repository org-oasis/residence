import { describe, expect, test } from "bun:test";
import { photoSwipeStep } from "../src/components/kit/usePhotoNavigation";

describe("photo swipes", () => {
  test("advance toward the next image in each reading direction", () => {
    const left = { x: 10, y: 12 };
    const right = { x: 100, y: 9 };
    expect(photoSwipeStep(right, left, false)).toBe(1);
    expect(photoSwipeStep(left, right, false)).toBe(-1);
    expect(photoSwipeStep(right, left, true)).toBe(-1);
    expect(photoSwipeStep(left, right, true)).toBe(1);
  });

  test("treats a gesture starting at the edge of the viewport as valid", () => {
    expect(photoSwipeStep({ x: 0, y: 5 }, { x: 40, y: 9 }, true)).toBe(1);
  });

  test("ignores taps, short drags and gestures traveling mostly vertically", () => {
    const origin = { x: 100, y: 100 };
    expect(photoSwipeStep(origin, origin, false)).toBe(0);
    expect(photoSwipeStep(origin, { x: 61, y: 99 }, false)).toBe(0);
    expect(photoSwipeStep(origin, { x: 55, y: 170 }, false)).toBe(0);
    expect(photoSwipeStep(origin, { x: 150, y: 150 }, true)).toBe(0);
  });
});
