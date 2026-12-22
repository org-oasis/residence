import { useLanguage } from "@/contexts/LanguageContext";

/**
 * The residence's facts on a slow band, as product pages run their promises.
 * The first copy is the readable list; the second only closes the loop and is
 * hidden from assistive technology. Hover stops it, and under reduced motion
 * it rests as a wrapped list.
 */
export default function Ticker() {
  const { t } = useLanguage();
  const { items, label } = t.kit.ticker;

  return (
    <section className="ticker" aria-label={label}>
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
    </section>
  );
}
