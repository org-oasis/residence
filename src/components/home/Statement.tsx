import { useLanguage } from "@/contexts/LanguageContext";

export default function Statement() {
  const { t } = useLanguage();
  const { title, text } = t.landing.statement;

  return (
    <section className="statement" aria-labelledby="statement-title">
      <div className="container statement__body">
        <h2 className="statement__title" id="statement-title">{title}</h2>
        <p className="statement__text">{text}</p>
      </div>
    </section>
  );
}
