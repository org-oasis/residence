import { useState, type CSSProperties } from "react";
import { Home } from "@/components/icons";
import { useLanguage } from "@/contexts/LanguageContext";
import { beachAnchor, type BeachId, type BeachKind } from "@/data/beaches";
import { formatKm } from "./km";
import { useBeachCopy } from "./useBeachCopy";
import {
  COAST_H,
  COAST_W,
  EAST_PINS,
  FOAM_PATHS,
  GLINT_SETS,
  HILL_PATHS,
  HOME_POINT,
  LAND_PATH,
  PINS,
  RIVER_PATHS,
  ROAD_PATHS,
  SHORE_PATH,
  WEST_PINS,
  type CoastPin,
} from "./coast";

const VIEW = `0 0 ${COAST_W} ${COAST_H}`;

/** A parasol for a private beach, a wave for a wild one. */
function PinGlyph({ kind }: { kind: BeachKind }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      {kind === "private" ? (
        <path d="M4 12a8 8 0 0 1 16 0zM12 12v8" />
      ) : (
        <path d="M3 10c3-3 6 3 9 0s6 3 9 0M3 16c3-3 6 3 9 0s6 3 9 0" />
      )}
    </svg>
  );
}

const point = (x: number, y: number, extra: Record<string, number> = {}) =>
  ({ "--x": x, "--y": y, ...Object.fromEntries(Object.entries(extra).map(([k, v]) => [`--${k}`, v])) }) as CSSProperties;

interface LegendProps {
  pins: readonly CoastPin[];
  title: string;
  side: "west" | "east";
  active: BeachId | null;
  onActive: (id: BeachId | null) => void;
}

function Legend({ pins, title, side, active, onActive }: LegendProps) {
  const { language } = useLanguage();
  const b = useBeachCopy();
  return (
    <div className={`coast__group coast__group--${side}`}>
      <h3>{title}</h3>
      <ol>
        {pins.map(({ beach }) => (
          <li key={beach.id}>
            <a
              href={`#${beachAnchor(beach.id)}`}
              data-active={active === beach.id ? "" : undefined}
              onPointerEnter={() => onActive(beach.id)}
              onPointerLeave={() => onActive(null)}
              onFocus={() => onActive(beach.id)}
              onBlur={() => onActive(null)}
            >
              <span className="coast__key" data-kind={beach.kind} aria-hidden="true" />
              <span className="coast__key-name">{b.items[beach.id]}</span>
              <span className="coast__key-km">{formatKm(language, beach.km, b.km)}</span>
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
 * residence and each beach rises onto the sand when the road reaches it.
 * The drawing reads west to east in every language, as the coast does; the
 * lists under it carry the same beaches, names and distances as text.
 */
export default function CoastMap() {
  const { language } = useLanguage();
  const b = useBeachCopy();
  const c = b.coast;
  const [active, setActive] = useState<BeachId | null>(null);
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
            data-active={active === beach.id ? "" : undefined}
            data-edge={x < 0.14 ? "start" : x > 0.86 ? "end" : undefined}
            style={point(x, y, { p: along })}
            tabIndex={-1}
            onPointerEnter={() => setActive(beach.id)}
            onPointerLeave={() => setActive(null)}
          >
            <span className="coast__dot">
              <PinGlyph kind={beach.kind} />
            </span>
            <span className="coast__km" dir="auto">
              {formatKm(language, beach.km, b.km)}
            </span>
            <span className="coast__name" dir="auto">
              {b.items[beach.id]}
            </span>
          </a>
        ))}
      </div>

      <nav className="coast__legend" aria-label={c.label}>
        <Legend pins={WEST_PINS} title={b.side.west} side="west" active={active} onActive={setActive} />
        <Legend pins={EAST_PINS} title={b.side.east} side="east" active={active} onActive={setActive} />
      </nav>
      <p className="coast__note">
        <span className="coast__key" data-kind="private" aria-hidden="true" />
        {c.legendPrivate}
        <span className="coast__key" data-kind="wild" aria-hidden="true" />
        {c.legendWild}
        <span className="coast__note-scale">{c.note}</span>
      </p>
    </div>
  );
}
