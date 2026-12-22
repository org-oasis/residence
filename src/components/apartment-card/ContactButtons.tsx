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
  const topic = { apartment: { name: apartmentName, id: apartmentId, phone: contactPhone } };

  const links = [
    { href: telegramHref(t.contact.message, topic), Icon: Telegram, label: "Telegram" },
    { href: phoneHref(contactPhone), Icon: Phone, label: t.contact.phone },
  ];
  const channels = airbnbLink ? [...links, { href: airbnbLink, Icon: Airbnb, label: t.apartments.bookOnAirbnb }] : links;

  return (
    <ul className="catalog-contacts">
      <li className="catalog-contacts__main">
        <a href={whatsappHref(t.contact.message, topic)} target="_blank" rel="noopener noreferrer">
          <Whatsapp aria-hidden="true" />
          {t.kit.bar.bookOn}
        </a>
      </li>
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
