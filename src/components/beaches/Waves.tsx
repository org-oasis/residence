import { cn } from "@/lib/utils";

/** Back to front: a long slow swell, a shorter one, the foam line meeting the next ground. */
const LAYERS = ["back", "mid", "front"] as const;

/**
 * A band of three wave layers that slide at different speeds as the page
 * scrolls, so nothing moves unless the reader does. The shapes are CSS masks
 * (immersive.css), so the band costs the page three empty elements. The front
 * layer takes the colour of the ground that follows (`--wave-front`), so the
 * section above seems to end in the sea. Decoration only: hidden from
 * assistive technology.
 */
export default function Waves({ className }: { className?: string }) {
  return (
    <div className={cn("waves waves--scroll", className)} aria-hidden="true">
      {LAYERS.map((name) => (
        <span key={name} className={`waves__layer waves__layer--${name}`} />
      ))}
    </div>
  );
}
