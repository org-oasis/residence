import { Whatsapp } from "@/components/icons";
import { useLanguage } from "@/contexts/LanguageContext";

/** The next step after the calendar: the guest has found free dates, and sends them. */
export default function SendDates({ href }: { href: string }) {
  const { datesTitle, datesSend } = useLanguage().t.kit.detail;
  return (
    <div className="send-dates">
      <p>{datesTitle}</p>
      <a className="btn btn--sun press" href={href} target="_blank" rel="noopener noreferrer">
        <Whatsapp aria-hidden="true" />
        {datesSend}
      </a>
    </div>
  );
}
