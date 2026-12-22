import type { BeachKind, RoadKind } from "@/data/beaches";

const W = 220;
const MID = 14;
const START = 8;
const END = W - 8;

/** A run of bends between two points: tight bends for a very winding road. */
function bends(from: number, to: number, period: number, amplitude: number): string {
  let d = "";
  for (let x = from; x < to - 0.5; x += period) {
    const end = Math.min(x + period, to);
    const half = (end - x) / 2;
    d += `Q${x + half / 2} ${MID - amplitude} ${x + half} ${MID}Q${x + half * 1.5} ${MID + amplitude} ${end} ${MID}`;
  }
  return d;
}

/** The road's outline from the residence (left) to the beach (right), and an optional walk at the end. */
function shape(road: RoadKind): { drive: string; walk?: string; dashed?: boolean } {
  switch (road) {
    case "pavedThenWinding":
      return { drive: `M${START} ${MID}H120${bends(120, END, 23, 6)}` };
    case "veryWinding":
      return { drive: `M${START} ${MID}${bends(START, END, 16, 8)}` };
    case "pavedThenVeryWindingWalk":
      return { drive: `M${START} ${MID}H96${bends(96, 176, 16, 8)}`, walk: `M182 ${MID}H${END}` };
    case "unknown":
      return { drive: `M${START} ${MID}H${END}`, dashed: true };
    default:
      return { drive: `M${START} ${MID}H${END}` };
  }
}

interface RoadLineProps {
  road: RoadKind;
  kind: BeachKind;
}

/**
 * The trip drawn small: the residence, the road as the owner describes it,
 * the beach. The scroll draws it in from the residence's end. Decoration: the
 * same words sit right beside it.
 */
export default function RoadLine({ road, kind }: RoadLineProps) {
  const { drive, walk, dashed } = shape(road);
  return (
    <svg className="road" viewBox={`0 0 ${W} 28`} aria-hidden="true" focusable="false">
      {dashed ? (
        <path className="road__line road__line--unknown" d={drive} />
      ) : (
        <path className="road__line road__line--drawn" d={drive} pathLength={1} />
      )}
      {walk && <path className="road__walk" d={walk} />}
      <circle className="road__home" cx={START} cy={MID} r={5} />
      <circle className={`road__beach road__beach--${kind}`} cx={END} cy={MID} r={6} />
    </svg>
  );
}
