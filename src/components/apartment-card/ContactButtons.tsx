import { Airbnb, Phone, Telegram, Whatsapp } from "@/components/icons";
import { phoneHref, telegramHref, whatsappHref } from "@/components/kit/contact-links";
import { useLanguage } from "@/contexts/LanguageContext";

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
  const prefix = t.contact.messagePrefix;
  const subject = { name: apartmentName, id: apartmentId, phone: contactPhone };

  const links = [
    { href: whatsappHref(prefix, subject), Icon: Whatsapp, label: "WhatsApp" },
    { href: telegramHref(prefix, subject), Icon: Telegram, label: "Telegram" },
    { href: phoneHref(contactPhone), Icon: Phone, label: t.contact.phone },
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
