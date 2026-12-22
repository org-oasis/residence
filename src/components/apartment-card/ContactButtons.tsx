import { Airbnb, Phone, Telegram, Whatsapp } from "@/components/icons";
import { useLanguage } from "@/contexts/LanguageContext";

const DEFAULT_PHONE = "213561472990";

interface Props {
  apartmentId: string;
  apartmentName: string;
  airbnbLink?: string;
  contactPhone?: string;
}

export default function ContactButtons({
  apartmentId,
  apartmentName,
  airbnbLink,
  contactPhone,
}: Props) {
  const { t } = useLanguage();
  const phone = contactPhone || DEFAULT_PHONE;
  const intent = encodeURIComponent(
    `${t.contact.messagePrefix} "${apartmentName}" [N°${apartmentId}]`,
  );

  const links = [
    { href: `https://wa.me/${phone}?text=${intent}`, Icon: Whatsapp, label: "WhatsApp" },
    { href: `https://t.me/residence_oasis?text=${intent}`, Icon: Telegram, label: "Telegram" },
    { href: `tel:+${phone}`, Icon: Phone, label: t.contact.phone },
  ];
  const channels = airbnbLink ? [...links, { href: airbnbLink, Icon: Airbnb, label: t.apartments.bookOnAirbnb }] : links;

  return (
    <ul className="catalog-contacts">
      {channels.map(({ href, Icon, label }) => (
        <li key={href}>
          <a
            href={href}
            target={href.startsWith("https:") ? "_blank" : undefined}
            rel="noopener noreferrer"
            aria-label={label}
            title={label}
          >
            <Icon aria-hidden="true" />
          </a>
        </li>
      ))}
    </ul>
  );
}
