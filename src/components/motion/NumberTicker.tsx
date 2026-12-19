import { useEffect, useMemo, useRef } from "react";

interface NumberTickerProps {
  value: number;
  locale: string;
  format?: Intl.NumberFormatOptions;
  duration?: number;
  className?: string;
}

/** A directional price roll with a normal, readable amount in the HTML. */
export function NumberTicker({ value, locale, format, duration = 420, className }: NumberTickerProps) {
  const formatter = useMemo(() => new Intl.NumberFormat(locale, format), [locale, format]);
  const text = formatter.format(value);
  const previous = useRef({ value, text });
  const trackRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const last = previous.current;
    previous.current = { value, text };

    const track = trackRef.current;
    if (!track || !track.animate || value === last.value || text === last.text || duration <= 0) return;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (preference.matches) return;

    const direction = value > last.value ? 1 : -1;
    track.dataset.previous = last.text;
    track.style.setProperty("--nt-previous-offset", `${-direction * 100}%`);
    const animation = track.animate(
      { transform: [`translateY(${direction * 100}%)`, "translateY(0)"] },
      { duration, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
    );
    const reset = () => {
      preference.removeEventListener("change", onPreferenceChange);
      animation.onfinish = null;
      animation.cancel();
      track.removeAttribute("data-previous");
      track.style.removeProperty("--nt-previous-offset");
    };
    function onPreferenceChange(event: MediaQueryListEvent) {
      if (event.matches) reset();
    }
    animation.onfinish = reset;
    preference.addEventListener("change", onPreferenceChange);
    return reset;
  }, [text, value, duration]);

  return (
    <span className={className ? `nt ${className}` : "nt"}>
      <span className="sr-only">{text}</span>
      <span ref={trackRef} className="nt__track" aria-hidden="true">{text}</span>
    </span>
  );
}
