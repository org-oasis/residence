import { Whatsapp } from "@/components/icons";
import { useLanguage } from "@/contexts/LanguageContext";
import { cn } from "@/lib/utils";

interface BookingCtaProps {
  /** The WhatsApp link, its first message already written. */
  href: string;
  /** The lowest nightly rate, formatted with its currency. */
  price: string;
  className?: string;
}

/** The two-part booking button: what it does on one side, the nightly rate on the other. */
export default function BookingCta({ href, price, className }: BookingCtaProps) {
  const { bar } = useLanguage().t.kit;
  return (
    <a className={cn("btn-split", className)} href={href} target="_blank" rel="noopener noreferrer">
      <span className="btn-split__do">
        <Whatsapp aria-hidden="true" />
        <span className="lbl-long">{bar.bookOn}</span>
        <span className="lbl-short">{bar.book}</span>
      </span>
      <span className="btn-split__price">
        <small>{bar.from}</small> {price} <small>{bar.perNight}</small>
      </span>
    </a>
  );
}
