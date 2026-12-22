import { BEACHES, RESORTS, type Beach, type Resort, type RoadKind } from "@/data/beaches";

/**
 * The coast drawn on the beach page: a stylised strip of shore, west to east,
 * with the residence inland and every beach on the sand. Nothing here is a
 * position: the public beach sits straight up from the door, the others in
 * distance order, the near ones close to the residence and the far ones past
 * a gap, so the drawing reads like the way there and never like a map. Everything is computed once, at module load, and
 * lands in the prerendered HTML.
 */

export const COAST_W = 1200;
export const COAST_H = 520;

type Point = readonly [number, number];

/** Shoreline height at x: a few long swells, a bay, and Cap de Fer's headland at the east end. */
export function shoreY(x: number): number {
  const swell = 16 * Math.sin(x / 96) + 9 * Math.sin(x / 41 + 1.3);
  const bay = 26 * Math.exp(-(((x - 470) / 120) ** 2));
  const cape = -118 * Math.exp(-(((x - 1150) / 52) ** 2));
  return 232 + swell + bay + cape;
}

/** Private beaches take the first two steps from the residence; wild ones start past a gap. */
const MARGIN = 48;
const NEAR_SLOTS = [1, 2] as const;
const FAR_START = 3.6;

function slots(count: number, nearCount: number): number[] {
  return Array.from({ length: count }, (_, i) => (i < nearCount ? NEAR_SLOTS[i] : FAR_START + (i - nearCount)));
}

const byKm = (a: Beach, b: Beach) => a.km - b.km;
/** The public beach is the one in front of the door; the branches carry the rest. */
const front = BEACHES.filter((b) => b.kind === "public").sort(byKm);
const west = BEACHES.filter((b) => b.side === "west" && b.kind !== "public").sort(byKm);
const east = BEACHES.filter((b) => b.side === "east" && b.kind !== "public").sort(byKm);
const nearOf = (list: Beach[]) => list.filter((b) => b.kind === "private").length;
const westSlots = slots(west.length, nearOf(west));
const eastSlots = slots(east.length, nearOf(east));
const westEnd = westSlots[westSlots.length - 1] ?? 1;
const eastEnd = eastSlots[eastSlots.length - 1] ?? 1;
const step = (COAST_W - 2 * MARGIN) / (westEnd + eastEnd);
const homeX = MARGIN + westEnd * step;

/** The residence, inland, between the two branches, in viewBox units. */
export const HOME_POINT: Point = [homeX, shoreY(homeX) + 120];

export interface CoastPin {
  beach: Beach;
  /** Position in the drawing, as fractions of its width and height. */
  x: number;
  y: number;
  /** How far along its branch, 0 at the residence and 1 at the far end. */
  along: number;
}

function pinsFor(list: Beach[], slotList: number[], sign: 1 | -1, end: number): CoastPin[] {
  return list.map((beach, i) => {
    const x = homeX + sign * slotList[i] * step;
    return { beach, x: x / COAST_W, y: (shoreY(x) + 16) / COAST_H, along: slotList[i] / end };
  });
}

export const WEST_PINS: readonly CoastPin[] = pinsFor(west, westSlots, -1, westEnd);
export const EAST_PINS: readonly CoastPin[] = pinsFor(east, eastSlots, 1, eastEnd);
/** On the shore right above the residence, first to rise. */
export const FRONT_PINS: readonly CoastPin[] = front.map((beach, i) => {
  const x = homeX + (i - (front.length - 1) / 2) * step * 0.5;
  return { beach, x: x / COAST_W, y: (shoreY(x) + 16) / COAST_H, along: 0 };
});
/** West to east, as the drawing reads. */
export const PINS: readonly CoastPin[] = [...WEST_PINS].reverse().concat(FRONT_PINS, EAST_PINS);
/** Each side's list, nearest first, the beach in front filed with its own side. */
export const SIDE_PINS: Readonly<Record<Beach["side"], readonly CoastPin[]>> = {
  west: [...FRONT_PINS.filter((p) => p.beach.side === "west"), ...WEST_PINS].sort((a, b) => a.beach.km - b.beach.km),
  east: [...FRONT_PINS.filter((p) => p.beach.side === "east"), ...EAST_PINS].sort((a, b) => a.beach.km - b.beach.km),
};

/** A resort stands inland behind its beach, a little further out along the coast. */
const RESORT_INLAND = 96;
const RESORT_OUT = 30;

export interface ResortPin {
  resort: Resort;
  /** Position in the drawing, as fractions of its width and height. */
  x: number;
  y: number;
  /** Rises just after its beach. */
  along: number;
  /** Its beach's pin, in viewBox units, for the path between them. */
  beach: Point;
}

const pinOf = (id: Beach["id"]): CoastPin => {
  const pin = PINS.find((p) => p.beach.id === id);
  if (!pin) throw new Error(`No pin for beach ${id}`);
  return pin;
};

export const RESORT_PINS: readonly ResortPin[] = RESORTS.map((resort) => {
  const beachPin = pinOf(resort.beach);
  const x = beachPin.x * COAST_W + (resort.side === "west" ? -RESORT_OUT : RESORT_OUT);
  return {
    resort,
    x: x / COAST_W,
    y: (shoreY(x) + RESORT_INLAND) / COAST_H,
    along: beachPin.along + 0.06,
    beach: [beachPin.x * COAST_W, beachPin.y * COAST_H] as Point,
  };
});

const r = (n: number) => Math.round(n * 10) / 10;
const pt = ([x, y]: Point) => `${r(x)} ${r(y)}`;

/** A smooth curve through the points (Catmull-Rom, as cubic Béziers). */
function smooth(points: readonly Point[], tension = 0.5): string {
  if (points.length < 2) return "";
  let d = `M${pt(points[0])}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(points.length - 1, i + 2)];
    const c1: Point = [p1[0] + ((p2[0] - p0[0]) * tension) / 3, p1[1] + ((p2[1] - p0[1]) * tension) / 3];
    const c2: Point = [p2[0] - ((p3[0] - p1[0]) * tension) / 3, p2[1] - ((p3[1] - p1[1]) * tension) / 3];
    d += `C${pt(c1)} ${pt(c2)} ${pt(p2)}`;
  }
  return d;
}

const sample = (from: number, to: number, n: number, f: (x: number) => number): Point[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const x = from + ((to - from) * i) / n;
    return [x, f(x)] as Point;
  });

/** The shore itself. */
export const SHORE_PATH = smooth(sample(0, COAST_W, 60, shoreY));
/** The land: everything below the shore. The sea is the ground under it. */
export const LAND_PATH = `${SHORE_PATH}L${COAST_W} ${COAST_H}L0 ${COAST_H}Z`;
/** Two lines of foam just off the shore. */
export const FOAM_PATHS = [10, 24].map((offset) => smooth(sample(0, COAST_W, 60, (x) => shoreY(x) - offset)));

/** Low hills behind the beach, for depth. */
export const HILL_PATHS = [
  `${smooth(sample(0, COAST_W, 24, (x) => 420 + 24 * Math.sin(x / 130 + 0.6)))}L${COAST_W} ${COAST_H}L0 ${COAST_H}Z`,
  `${smooth(sample(0, COAST_W, 24, (x) => 468 + 18 * Math.sin(x / 90 + 2.1)))}L${COAST_W} ${COAST_H}L0 ${COAST_H}Z`,
];

/** Each oued runs down from the hills to its beach. */
export const RIVER_PATHS = PINS.filter((p) => p.beach.glyph === "river").map(({ x }) => {
  const sx = x * COAST_W + 14;
  const top = shoreY(sx) + 8;
  return smooth(
    Array.from({ length: 7 }, (_, i) => [sx + 12 * Math.sin(i * 1.7) * (i / 6), top + (i * (COAST_H - top)) / 6] as Point),
  );
});

/**
 * How the road looks on the way into a beach, from the owner's notes: paved
 * stretches run smooth, winding ones zigzag, very winding ones zigzag tight.
 */
const WIGGLE: Record<RoadKind, { from: number; amp: number; turns: number }> = {
  fee: { from: 1, amp: 0, turns: 0 },
  paved: { from: 1, amp: 0, turns: 0 },
  unknown: { from: 1, amp: 0, turns: 0 },
  pavedThenWinding: { from: 0.55, amp: 7, turns: 3 },
  veryWinding: { from: 0.1, amp: 10, turns: 5 },
  pavedThenVeryWindingWalk: { from: 0.45, amp: 10, turns: 4 },
};

function roadTo(from: Point, to: Point, road: RoadKind): Point[] {
  const { from: start, amp, turns } = WIGGLE[road];
  if (!amp) return [[(from[0] + to[0]) / 2, Math.max(from[1], to[1]) + 34], to];
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  const count = turns * 2;
  const wiggles = Array.from({ length: count }, (_, i) => {
    const t = start + ((1 - start) * (i + 1)) / (count + 1);
    const side = i % 2 === 0 ? 1 : -1;
    return [from[0] + dx * t + nx * amp * side, from[1] + dy * t + ny * amp * side + 22 * Math.sin(Math.PI * t)] as Point;
  });
  return [...wiggles, to];
}

function branch(pins: readonly CoastPin[]): string {
  const points: Point[] = [HOME_POINT];
  let prev: Point = HOME_POINT;
  for (const pin of pins) {
    const at: Point = [pin.x * COAST_W, pin.y * COAST_H + 6];
    points.push(...roadTo(prev, at, pin.beach.road));
    prev = at;
  }
  return smooth(points, 0.6);
}

/** The road out of the residence, one branch each way, drawn by the scroll. */
export const ROAD_PATHS = { west: branch(WEST_PINS), east: branch(EAST_PINS) } as const;

/** Short glints on the water; three sets so they can twinkle in turn. */
export const GLINT_SETS: readonly string[] = [0, 1, 2].map((set) => {
  let d = "";
  for (let i = 0; i < 9; i++) {
    const seed = set * 9 + i + 1;
    const x = ((seed * 137.5) % (COAST_W - 80)) + 40;
    const y = 26 + ((seed * 71.3) % Math.max(40, shoreY(x) - 70));
    d += `M${r(x)} ${r(y)}h${14 + ((seed * 29) % 18)}`;
  }
  return d;
});

/** A short footpath from each resort down to its own beach, bowed away from the residence. */
export const RESORT_PATHS: readonly string[] = RESORT_PINS.map(({ resort, x, y, beach }) => {
  const from: Point = [x * COAST_W, y * COAST_H];
  const to: Point = [beach[0], beach[1] + 12];
  const bow = resort.side === "west" ? -22 : 22;
  const mid: Point = [(from[0] + to[0]) / 2 + bow, (from[1] + to[1]) / 2];
  return `M${pt(from)}Q${pt(mid)} ${pt(to)}`;
});

/** The walk from the door up to the beach in front, a dotted path like the resorts' own. */
export const FRONT_PATHS: readonly string[] = FRONT_PINS.map(({ x, y }) => {
  const from: Point = [HOME_POINT[0], HOME_POINT[1] - 22];
  const to: Point = [x * COAST_W, y * COAST_H + 14];
  const mid: Point = [(from[0] + to[0]) / 2 + 16, (from[1] + to[1]) / 2];
  return `M${pt(from)}Q${pt(mid)} ${pt(to)}`;
});
