import { Fragment, type CSSProperties } from "react";
import { useLanguage } from "@/contexts/LanguageContext";

/** Each word owns a small range of the paragraph's CSS view timeline. */
export default function Statement() {
  const { t } = useLanguage();
  const words = t.landing.statement.flatMap(({ text, strong }) =>
    text.split(" ").map((word) => ({ word, strong })),
  );

  return (
    <section className="statement">
      <div className="container">
        <p className="statement__text">
          {words.map(({ word, strong }, index) => (
            <Fragment key={index}>
              <span
                className={strong ? "wh-word wh-word--strong" : "wh-word"}
                style={{
                  "--word-start": `${(100 * index) / words.length}%`,
                  "--word-end": `${(100 * (index + 1)) / words.length}%`,
                } as CSSProperties}
              >
                {word}
              </span>{index < words.length - 1 ? " " : null}
            </Fragment>
          ))}
        </p>
      </div>
    </section>
  );
}
