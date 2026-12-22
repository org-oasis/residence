import { useLanguage } from "@/contexts/LanguageContext";
import { setSeaStill, useSeaStill } from "@/lib/sea";

/**
 * Stops or restarts every looping wave and sun on the site (WCAG 2.2.2). It
 * sits in every hero, and the choice is kept for the next pages. The pause and
 * play marks are drawn by CSS from html[data-still] (immersive.css), so the
 * first screen's HTML carries no icon.
 */
export default function SeaToggle() {
  const { t } = useLanguage();
  const still = useSeaStill();
  return (
    <button
      type="button"
      className="sea-toggle press"
      aria-label={still ? t.kit.sea.play : t.kit.sea.pause}
      onClick={() => setSeaStill(!still)}
    />
  );
}
