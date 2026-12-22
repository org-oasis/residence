import { useState } from "react";
import { Pause, Play } from "@/components/icons";
import { useLanguage } from "@/contexts/LanguageContext";

/**
 * The residence's facts on a slow band, as product pages run their promises.
 * The first copy is the readable list; the second only closes the loop and is
 * hidden from assistive technology. Hover, keyboard focus and the button stop
 * it, and under reduced motion it rests as a wrapped list.
 */
export default function Ticker() {
  const { t } = useLanguage();
  const [paused, setPaused] = useState(false);
  const { items, label, pause, play } = t.kit.ticker;

  return (
    <section className="ticker" aria-label={label} data-paused={paused ? "" : undefined}>
      <div className="ticker__viewport">
        <div className="ticker__track">
          <ul className="ticker__list">
            {items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <ul className="ticker__list ticker__list--echo" aria-hidden="true">
            {items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </div>
      <button
        type="button"
        className="ticker__toggle press"
        aria-label={paused ? play : pause}
        title={paused ? play : pause}
        onClick={() => setPaused((value) => !value)}
      >
        {paused ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}
      </button>
    </section>
  );
}
