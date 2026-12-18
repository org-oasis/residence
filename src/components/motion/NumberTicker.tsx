import { useEffect, useMemo, useRef } from "react";

/*
 * Number Ticker, adapted from affectUI's Number Ticker (MIT,
 * https://github.com/flohoeller/affectui). Every digit is a column that rolls
 * to its new value, up when the number grows, down when it shrinks; separators
 * and currency signs stay put. Two changes for this site: the server renders
 * the real digits (no count-in from zero, so the prerendered page and search
 * engines read the price), and the styles live in src/motion.css.
 */

interface NumberTickerProps {
  value: number;
  /** Locale used to format the number, e.g. "fr-DZ". */
  locale: string;
  format?: Intl.NumberFormatOptions;
  /** Length of a roll in ms. */
  duration?: number;
  className?: string;
}

type Part = { key: string; digit: number } | { key: string; char: string };

/** Parts keyed from the right, so the ones column keeps its identity when the number grows. */
function split(text: string): Part[] {
  const chars = Array.from(text);
  const parts: Part[] = [];
  let d = 0;
  let s = 0;
  for (let i = chars.length - 1; i >= 0; i--) {
    const c = chars[i];
    if (c >= "0" && c <= "9") parts.unshift({ key: `d${d++}`, digit: c.charCodeAt(0) - 48 });
    else parts.unshift({ key: `s${s++}`, char: c });
  }
  return parts;
}

const mod10 = (n: number) => ((n % 10) + 10) % 10;
const ease = (t: number) => 1 - Math.pow(1 - t, 4);
/** The stack holds 0 to 9 plus a trailing 0, so 9 to 0 rolls seamlessly. */
const offset = (pos: number) => `translateY(${(-mod10(pos) / 11) * 100}%)`;

interface Roll {
  pos: number;
  from: number;
  to: number;
}

export function NumberTicker({ value, locale, format, duration = 900, className }: NumberTickerProps) {
  const formatKey = JSON.stringify(format ?? {});
  const text = useMemo(
    () => new Intl.NumberFormat(locale, format).format(value),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [value, locale, formatKey],
  );
  const parts = useMemo(() => split(text), [text]);

  const rolls = useRef(new Map<string, Roll>());
  const stacks = useRef(new Map<string, HTMLElement>());
  const previous = useRef(value);

  useEffect(() => {
    if (value === previous.current) return;
    const up = value > previous.current;
    previous.current = value;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const keys = new Set<string>();

    for (const p of parts) {
      if (!("digit" in p)) continue;
      keys.add(p.key);
      const r = rolls.current.get(p.key) ?? { pos: p.digit, from: p.digit, to: p.digit };
      const delta = up ? mod10(p.digit - r.pos) : -mod10(r.pos - p.digit);
      rolls.current.set(p.key, { pos: reduce ? r.pos + delta : r.pos, from: r.pos, to: r.pos + delta });
    }
    for (const k of [...rolls.current.keys()]) if (!keys.has(k)) rolls.current.delete(k);

    const apply = () => {
      for (const [k, r] of rolls.current) {
        const el = stacks.current.get(k);
        if (el) el.style.transform = offset(r.pos);
      }
    };
    if (reduce) {
      apply();
      return;
    }

    let raf = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - t0) / duration);
      const e = ease(t);
      for (const r of rolls.current.values()) r.pos = r.from + (r.to - r.from) * e;
      apply();
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [parts, value, duration]);

  return (
    <span className={["nt", className].filter(Boolean).join(" ")}>
      <span className="sr-only">{text}</span>
      <span className="nt__track" aria-hidden="true">
        {parts.map((p) =>
          "digit" in p ? (
            <span key={p.key} className="nt__col">
              <span
                className="nt__stack"
                // The server renders every column on its digit; later rolls write the transform directly.
                style={{ transform: offset(p.digit) }}
                ref={(el) => {
                  if (!el) return;
                  stacks.current.set(p.key, el);
                  if (!rolls.current.has(p.key)) rolls.current.set(p.key, { pos: p.digit, from: p.digit, to: p.digit });
                  return () => {
                    if (stacks.current.get(p.key) === el) stacks.current.delete(p.key);
                  };
                }}
              >
                {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((n, i) => (
                  <span key={i} className="nt__cell">
                    {n}
                  </span>
                ))}
              </span>
            </span>
          ) : (
            <span key={p.key} className="nt__static">
              {p.char}
            </span>
          ),
        )}
      </span>
    </span>
  );
}
