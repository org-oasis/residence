import type { CSSProperties, ReactNode } from "react";

export type BadgeDeco = "rings" | "dots" | "rays";

interface IconBadgeProps {
  icon: ReactNode;
  /** The ornament that breathes around the icon. */
  deco?: BadgeDeco;
  size?: "sm" | "md" | "lg";
  /** On a palm band: shell icon, sun ornament. */
  onDark?: boolean;
  className?: string;
}

const MARKS = 12;
const step = (i: number) => ({ "--i": i }) as CSSProperties;

/** Points evenly spaced on a circle of the 100×100 badge box. */
function around(radius: number) {
  return Array.from({ length: MARKS }, (_, i) => {
    const angle = (i / MARKS) * Math.PI * 2;
    return { i, cos: Math.cos(angle), sin: Math.sin(angle), radius };
  });
}

function Ornament({ deco }: { deco: BadgeDeco }) {
  if (deco === "rings") {
    return (
      <>
        {[0, 1, 2].map((i) => (
          <circle key={i} className="ib__ring" cx="50" cy="50" r="48" style={step(i)} />
        ))}
      </>
    );
  }
  if (deco === "dots") {
    return (
      <>
        {around(47).map((p) => (
          <circle key={p.i} className="ib__dot" cx={(50 + p.cos * p.radius).toFixed(2)} cy={(50 + p.sin * p.radius).toFixed(2)} r="1.8" style={step(p.i)} />
        ))}
      </>
    );
  }
  return (
    <g className="ib__rays">
      {around(40).map((p) => (
        <line
          key={p.i}
          className="ib__ray"
          x1={(50 + p.cos * p.radius).toFixed(2)}
          y1={(50 + p.sin * p.radius).toFixed(2)}
          x2={(50 + p.cos * 49).toFixed(2)}
          y2={(50 + p.sin * 49).toFixed(2)}
          style={step(p.i)}
        />
      ))}
    </g>
  );
}

/**
 * A round badge for an icon, ringed by a quiet ornament that pulses, pings or
 * turns (CSS only, still under reduced motion). Decorative: the text beside it
 * carries the meaning, so the whole badge is hidden from assistive technology.
 */
export default function IconBadge({ icon, deco = "rings", size = "md", onDark = false, className }: IconBadgeProps) {
  const classes = ["ib", `ib--${deco}`, size !== "md" && `ib--${size}`, onDark && "ib--on-dark", className]
    .filter(Boolean)
    .join(" ");
  return (
    <span className={classes} aria-hidden="true">
      <svg className="ib__deco" viewBox="0 0 100 100">
        <Ornament deco={deco} />
      </svg>
      <span className="ib__core">{icon}</span>
    </span>
  );
}
