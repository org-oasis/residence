import { cn } from "@/lib/utils";

/** Back to front: a long slow swell, a shorter one, the foam line meeting the next ground. */
const LAYERS = ["back", "mid", "front"] as const;

interface WavesProps {
  className?: string;
  /** Turn the band over, for the top edge of a section. */
  flip?: boolean;
  /**
   * `loop`: the layers roll on their own while on screen (pages with a pause
   * control). `scroll`: they slide only as the page scrolls, so nothing moves
   * unless the reader does.
   */
  mode?: "loop" | "scroll";
}

/**
 * A band of three wave layers that roll at different speeds, each its own
 * composited layer sliding sideways. The wave shapes are CSS masks
 * (immersive.css), so the band costs the page three empty elements. The front layer takes the colour of the
 * ground that follows (`--wave-front`), so the section above seems to end in
 * the sea. Decoration only: hidden from assistive technology.
 */
export default function Waves({ className, flip = false, mode = "loop" }: WavesProps) {
  const loop = mode === "loop";
  return (
    <div
      className={cn("waves", flip && "waves--flip", !loop && "waves--scroll", className)}
      data-sea={loop ? "" : undefined}
      aria-hidden="true"
    >
      {LAYERS.map((name) => (
        <span key={name} className={cn("waves__layer", `waves__layer--${name}`, loop && "sea-anim")} />
      ))}
    </div>
  );
}
