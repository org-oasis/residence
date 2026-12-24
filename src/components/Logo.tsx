import { siteConfig } from "@/data/appData";

/** The drawing's own size: the ring and palm are its first 202 units, the name the rest. */
const VIEW_BOX = "0 0 558 217";

/**
 * The logo without a ground of its own, for a light bar. The palm, the ring and
 * the name take the text colour around it; the sun, the sea and the sand keep
 * their inks. A box narrower than the drawing shows its start: the emblem
 * without the name.
 */
export default function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox={VIEW_BOX} preserveAspectRatio="xMinYMid slice" className={className} role="img" aria-label={siteConfig.name}>
      <use href="/assets/logo.svg#logo" />
    </svg>
  );
}
