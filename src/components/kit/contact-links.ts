/** The owner's number in international form, without plus or spaces, as wa.me wants it. */
const OWNER_PHONE = "213561472990";
const TELEGRAM_CHAT = "https://t.me/residence_oasis";

/** The apartment a message is about, so the owner knows which one is meant. */
export interface ContactSubject {
  name: string;
  id: string;
  phone?: string;
}

/** The visitor's first line, already written. */
const firstLine = (prefix: string, subject?: ContactSubject) =>
  encodeURIComponent(`${prefix} ${subject ? `"${subject.name}" [N°${subject.id}]` : "Résidence Oasis"}`);

export function whatsappHref(prefix: string, subject?: ContactSubject): string {
  return `https://wa.me/${subject?.phone || OWNER_PHONE}?text=${firstLine(prefix, subject)}`;
}

export function telegramHref(prefix: string, subject?: ContactSubject): string {
  return `${TELEGRAM_CHAT}?text=${firstLine(prefix, subject)}`;
}

export function phoneHref(phone?: string): string {
  return `tel:+${phone || OWNER_PHONE}`;
}
