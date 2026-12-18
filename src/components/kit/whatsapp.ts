/** The owner's WhatsApp number, as wa.me wants it (no plus, no spaces). */
export const WHATSAPP_PHONE = "213561472990";

/**
 * A wa.me link with the visitor's first line already written: the apartment's
 * name and number when there is one, so the owner knows which one is meant.
 */
export function whatsappHref(prefix: string, apartment?: { name: string; id: string; phone?: string }): string {
  const subject = apartment ? `"${apartment.name}" [N°${apartment.id}]` : "Résidence Oasis";
  const phone = apartment?.phone || WHATSAPP_PHONE;
  return `https://wa.me/${phone}?text=${encodeURIComponent(`${prefix} ${subject}`)}`;
}
