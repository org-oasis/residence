import { fill } from "@/components/home/format";

/** The owner's number in international form, without plus or spaces, as wa.me wants it. */
const OWNER_PHONE = "213561472990";
const TELEGRAM_CHAT = "https://t.me/residence_oasis";

/** The apartment a message is about, so the owner knows which one is meant. */
export interface ContactSubject {
  name: string;
  id: string;
  phone?: string;
}

/** What the visitor was reading when they wrote. */
export interface MessageTopic {
  apartment?: ContactSubject;
  /** Title of the blog article the message comes from. */
  article?: string;
}

/** `t.contact.message`: the greeting, then one line for each thing a price needs. */
export interface MessageCopy {
  opening: string;
  apartment: string;
  article: string;
  arrival: string;
  departure: string;
  guests: string;
}

/** The visitor's first message, with blanks for the dates and the number of people. */
function firstMessage(copy: MessageCopy, { apartment, article }: MessageTopic): string {
  const lines = [
    copy.opening,
    apartment && fill(copy.apartment, { name: apartment.name, id: apartment.id }),
    article && fill(copy.article, { title: article }),
    copy.arrival,
    copy.departure,
    copy.guests,
  ];
  return encodeURIComponent(lines.filter(Boolean).join("\n"));
}

export function whatsappHref(copy: MessageCopy, topic: MessageTopic = {}): string {
  return `https://wa.me/${topic.apartment?.phone || OWNER_PHONE}?text=${firstMessage(copy, topic)}`;
}

export function telegramHref(copy: MessageCopy, topic: MessageTopic = {}): string {
  return `${TELEGRAM_CHAT}?text=${firstMessage(copy, topic)}`;
}

export function phoneHref(phone?: string): string {
  return `tel:+${phone || OWNER_PHONE}`;
}
