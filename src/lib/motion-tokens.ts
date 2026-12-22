/** Shared timing for deliberate scene changes and immediate control feedback. */
export const MOTION = {
  duration: {
    fast: 0.18,
    normal: 0.32,
    scene: 0.65,
  },
  ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
} as const;
