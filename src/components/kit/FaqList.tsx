export interface FaqItem {
  question: string;
  answer: string;
}

/**
 * Questions as native disclosure widgets: they open without script, the find
 * bar reaches the answers, and the plus turns to a cross when one is open.
 * Callers keep the FAQPage JSON-LD in their route meta.
 */
export default function FaqList({ items }: { items: readonly FaqItem[] }) {
  return (
    <div className="faq">
      {items.map((item) => (
        <details key={item.question} className="rv">
          <summary>
            <span>{item.question}</span>
            <span className="faq__icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M12 5v14M5 12h14" />
              </svg>
            </span>
          </summary>
          <p>{item.answer}</p>
        </details>
      ))}
    </div>
  );
}
