import { useState, type CSSProperties } from "react";
import { Home } from "@/components/icons";
import { useLanguage } from "@/contexts/LanguageContext";
import { beachAnchor, resortAnchor, type BeachKind, type Resort, type ResortGlyph } from "@/data/beaches";
import { formatKm } from "./km";
import { useBeachCopy } from "./useBeachCopy";
import {
  COAST_H,
  COAST_W,
  FOAM_PATHS,
  FRONT_PATHS,
  GLINT_SETS,
  HILL_PATHS,
  HOME_POINT,
  LAND_PATH,
  PINS,
  RESORT_PATHS,
  RESORT_PINS,
  RIVER_PATHS,
  ROAD_PATHS,
  SHORE_PATH,
  SIDE_PINS,
  type CoastPin,
} from "./coast";

const VIEW = `0 0 ${COAST_W} ${COAST_H}`;
const RESORTS_WEST = RESORT_PINS.filter((pin) => pin.resort.side === "west").map((pin) => pin.resort);
const RESORTS_EAST = RESORT_PINS.filter((pin) => pin.resort.side === "east").map((pin) => pin.resort);

/** A parasol for a private beach, the lifeguards' flag for the public one, a wave for a wild one. */
const PIN_GLYPHS: Record<BeachKind, string> = {
  private: "M4 12a8 8 0 0 1 16 0zM12 12v8",
  public: "M7 21V4M7 4h10l-2.5 4L17 12H7",
  wild: "M3 10c3-3 6 3 9 0s6 3 9 0M3 16c3-3 6 3 9 0s6 3 9 0",
};

function PinGlyph({ kind }: { kind: BeachKind }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d={PIN_GLYPHS[kind]} />
    </svg>
  );
}

/** A resort's tile: its slides into the water, or its hotel. */
function ResortMark({ glyph }: { glyph: ResortGlyph }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      {glyph === "slides" ? (
        <path d="M6 20V4M6 8h3c5 0 4 8 11 8M3 21c2-1.4 4 1.4 6 0s4 1.4 6 0 4 1.4 6 0" />
      ) : (
        <path d="M5 21V4h10v17M15 9h4v12M8 8h4M8 12h4M8 16h4M3 21h18" />
      )}
    </svg>
  );
}

/** Which place is lit, on the drawing and in the lists at once: "beach:<id>" or "resort:<id>". */
type ActiveKey = `beach:${string}` | `resort:${string}`;

const point = (x: number, y: number, extra: Record<string, number> = {}) =>
  ({ "--x": x, "--y": y, ...Object.fromEntries(Object.entries(extra).map(([k, v]) => [`--${k}`, v])) }) as CSSProperties;

interface LegendProps {
  pins: readonly CoastPin[];
  resorts: readonly Resort[];
  title: string;
  side: "west" | "east";
  active: ActiveKey | null;
  onActive: (key: ActiveKey | null) => void;
}

interface LegendRow {
  key: ActiveKey;
  href: string;
  kind: BeachKind | "resort";
  name: string;
  detail?: string;
  km: number;
}

/** One side of the coast as a list, nearest first; a resort comes just before its own beach. */
function Legend({ pins, resorts, title, side, active, onActive }: LegendProps) {
  const { language } = useLanguage();
  const b = useBeachCopy();
  const rows: LegendRow[] = pins.flatMap(({ beach }) => [
    ...resorts
      .filter((resort) => resort.beach === beach.id)
      .map((resort): LegendRow => ({
        key: `resort:${resort.id}`,
        href: `#${resortAnchor(resort.id)}`,
        kind: "resort",
        name: b.resorts.items[resort.id].name,
        detail: b.resorts.items[resort.id].detail,
        km: resort.km,
      })),
    { key: `beach:${beach.id}`, href: `#${beachAnchor(beach.id)}`, kind: beach.kind, name: b.items[beach.id], km: beach.km },
  ]);
  return (
    <div className={`coast__group coast__group--${side}`}>
      <h3>{title}</h3>
      <ol>
        {rows.map((row) => (
          <li key={row.key}>
            <a
              href={row.href}
              data-active={active === row.key ? "" : undefined}
              onPointerEnter={() => onActive(row.key)}
              onPointerLeave={() => onActive(null)}
              onFocus={() => onActive(row.key)}
              onBlur={() => onActive(null)}
            >
              <span className="coast__key" data-kind={row.kind} aria-hidden="true" />
              <span className="coast__key-name">
                {row.name}
                {row.detail && <span className="coast__key-detail"> {row.detail}</span>}
              </span>
              <span className="coast__key-km">{formatKm(language, row.km, b)}</span>
            </a>
          </li>
        ))}
      </ol>
    </div>
  );
}

/**
 * The page's signature: the coast either side of the residence, drawn in the
 * logo's colours. The sea glints and laps at the shore, the residence sends
 * out a slow pulse, and as the reader scrolls the road runs out from the
 * residence and each beach rises onto the sand when the road reaches it,
 * after the short walk up to the public beach in front of the door, with the
 * two resorts standing inland behind their own beaches.
 * The drawing reads west to east in every language, as the coast does; the
 * lists under it carry the same beaches, names and distances as text.
 */
export default function CoastMap() {
  const { language } = useLanguage();
  const b = useBeachCopy();
  const c = b.coast;
  const [active, setActive] = useState<ActiveKey | null>(null);
  const [homeX, homeY] = [HOME_POINT[0] / COAST_W, HOME_POINT[1] / COAST_H];

  return (
    <div className="coast">
      <div className="coast__stage" dir="ltr" data-sea aria-hidden="true">
        <svg className="coast__base" viewBox={VIEW} preserveAspectRatio="none" focusable="false">
          <rect className="coast__sea" width={COAST_W} height={COAST_H} />
          <path className="coast__shallows coast__shallows--deep" d={SHORE_PATH} />
          <path className="coast__shallows" d={SHORE_PATH} />
          <path className="coast__land" d={LAND_PATH} />
          {HILL_PATHS.map((d, i) => (
            <path key={d} className={`coast__hill coast__hill--${i}`} d={d} />
          ))}
          {RIVER_PATHS.map((d) => (
            <path key={d} className="coast__river" d={d} />
          ))}
          <path className="coast__shore" d={SHORE_PATH} />
        </svg>
        {GLINT_SETS.map((d, i) => (
          <svg
            key={d}
            className="coast__glints sea-anim"
            style={{ "--i": i } as CSSProperties}
            viewBox={VIEW}
            preserveAspectRatio="none"
            focusable="false"
          >
            <path d={d} />
          </svg>
        ))}
        <svg className="coast__foam sea-anim" viewBox={VIEW} preserveAspectRatio="none" focusable="false">
          {FOAM_PATHS.map((d) => (
            <path key={d} d={d} />
          ))}
        </svg>
        <svg className="coast__road" viewBox={VIEW} preserveAspectRatio="none" focusable="false">
          <path className="coast__road-bed" d={ROAD_PATHS.west} />
          <path className="coast__road-bed" d={ROAD_PATHS.east} />
          <path className="coast__road-line" d={ROAD_PATHS.west} pathLength={1} />
          <path className="coast__road-line" d={ROAD_PATHS.east} pathLength={1} />
          {FRONT_PATHS.map((d) => (
            <path key={d} className="coast__trail coast__trail--walk" d={d} />
          ))}
          {RESORT_PATHS.map((d) => (
            <path key={d} className="coast__trail" d={d} />
          ))}
        </svg>

        <span className="coast__compass coast__compass--west">
          {c.west}
        </span>
        <span className="coast__compass coast__compass--east">
          {c.east}
        </span>

        <span className="coast__home" style={point(homeX, homeY)}>
          <span className="coast__sonar sea-anim" />
          <span className="coast__sonar coast__sonar--late sea-anim" />
          <span className="coast__home-dot">
            <Home />
          </span>
          <span className="coast__home-label" dir="auto">
            {c.home}
          </span>
        </span>

        {PINS.map(({ beach, x, y, along }) => (
          <a
            key={beach.id}
            href={`#${beachAnchor(beach.id)}`}
            className="coast__pin"
            data-kind={beach.kind}
            data-active={active === `beach:${beach.id}` ? "" : undefined}
            data-edge={x < 0.14 ? "start" : x > 0.86 ? "end" : undefined}
            style={point(x, y, { p: along })}
            tabIndex={-1}
            onPointerEnter={() => setActive(`beach:${beach.id}`)}
            onPointerLeave={() => setActive(null)}
          >
            <span className="coast__dot">
              <PinGlyph kind={beach.kind} />
            </span>
            <span className="coast__km" dir="auto">
              {formatKm(language, beach.km, b)}
            </span>
            <span className="coast__name" dir="auto">
              {b.items[beach.id]}
            </span>
          </a>
        ))}

        {RESORT_PINS.map(({ resort, x, y, along }) => {
          const item = b.resorts.items[resort.id];
          return (
            <a
              key={resort.id}
              href={`#${resortAnchor(resort.id)}`}
              className="coast__pin coast__pin--resort"
              data-kind="resort"
              data-active={active === `resort:${resort.id}` ? "" : undefined}
              style={point(x, y, { p: along })}
              tabIndex={-1}
              onPointerEnter={() => setActive(`resort:${resort.id}`)}
              onPointerLeave={() => setActive(null)}
            >
              <span className="coast__dot">
                <ResortMark glyph={resort.glyph} />
              </span>
              <span className="coast__km" dir="auto">
                {item.name}
              </span>
              <span className="coast__name" dir="auto">
                {item.detail}
              </span>
            </a>
          );
        })}
      </div>

      <nav className="coast__legend" aria-label={c.label}>
        <Legend pins={SIDE_PINS.west} resorts={RESORTS_WEST} title={b.side.west} side="west" active={active} onActive={setActive} />
        <Legend pins={SIDE_PINS.east} resorts={RESORTS_EAST} title={b.side.east} side="east" active={active} onActive={setActive} />
      </nav>
      <p className="coast__note">
        <span className="coast__key" data-kind="private" aria-hidden="true" />
        {c.legendPrivate}
        <span className="coast__key" data-kind="public" aria-hidden="true" />
        {c.legendPublic}
        <span className="coast__key" data-kind="wild" aria-hidden="true" />
        {c.legendWild}
        <span className="coast__key" data-kind="resort" aria-hidden="true" />
        {c.legendResort}
        <span className="coast__note-scale">{c.note}</span>
      </p>
    </div>
  );
}
