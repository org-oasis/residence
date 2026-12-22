
import { useSyncExternalStore } from "react";
import { Link } from "react-router";
import { Facebook, MessageCircle, Send, Phone, MapPin } from "@/components/icons";
import { useLanguage } from "@/contexts/LanguageContext";
import { useLocalizedHref } from "@/lib/i18n";
import { contactInfo, googleMapsUrl, siteConfig } from "@/data/appData";

const BUILD_YEAR = Number(import.meta.env.VITE_BUILD_YEAR) || new Date().getFullYear();
const noSubscription = () => () => {};
const visitorYear = () => new Date().getFullYear();
const builtYear = () => BUILD_YEAR;

export default function Footer() {
  const { t } = useLanguage();
  const loc = useLocalizedHref();
  // Hydrate with the year the page was built in, then show the visitor's:
  // a page built in December and read in January must not mismatch.
  const currentYear = useSyncExternalStore(noSubscription, visitorYear, builtYear);

  return (
    <footer className="bg-card text-card-foreground pt-16 pb-8 border-t bbar-room">
      <div className="container">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          <div>
            <h2 className="text-xl font-bold mb-4">{siteConfig.name}</h2>
            <p className="text-muted-foreground mb-4">
              {t.footer.description}
            </p>
            <div className="flex gap-4">
              <a target="_blank" rel="noopener noreferrer" href={contactInfo.social.facebook} className="text-muted-foreground hover:text-primary transition-colors">
                <Facebook size={20} />
                <span className="sr-only">Facebook</span>
              </a>
              <a target="_blank" rel="noopener noreferrer" href={contactInfo.social.whatsapp} className="text-muted-foreground hover:text-primary transition-colors">
                <MessageCircle size={20} />
                <span className="sr-only">WhatsApp</span>
              </a>
              <a target="_blank" rel="noopener noreferrer" href={contactInfo.social.telegram} className="text-muted-foreground hover:text-primary transition-colors">
                <Send size={20} />
                <span className="sr-only">Telegram</span>
              </a>
            </div>
          </div>

          <div>
            <h2 className="text-xl font-bold mb-4">{t.footer.quickLinks}</h2>
            <ul className="space-y-2">
              {[
                { name: t.nav.home, path: loc("/") },
                { name: t.nav.apartments, path: loc("/apartments") },
                { name: t.nav.beaches, path: loc("/beaches") },
                { name: t.nav.gallery, path: loc("/gallery") },
                { name: t.nav.blog, path: loc("/blog") },
                { name: t.nav.reglement, path: loc("/reglement") },
                { name: t.nav.contact, path: loc("/contact") },
              ].map((link) => (
                <li key={link.name}>
                  <Link viewTransition
                    to={link.path}
                    className="text-muted-foreground hover:text-primary transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-xl font-bold mb-4">{t.footer.contact}</h2>
            <ul className="space-y-3">
              <li className="flex items-start">
                <MapPin className="w-6 h-6 me-2 mt-0.5 text-primary" />
                <a
                  href={googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-muted-foreground hover:text-primary transition-colors"
                >
                  {contactInfo.address.street}<br />
                  {contactInfo.address.locality}, {contactInfo.address.region} {contactInfo.address.postalCode}<br />
                  {contactInfo.address.country}
                </a>
              </li>
              <li className="flex items-center">
                <Phone className="w-6 h-6 me-2 text-primary" />
                <a
                  href={`tel:${contactInfo.phone.primary.replace(/[^+\d]/g, "")}`}
                  dir="ltr"
                  className="text-muted-foreground hover:text-primary transition-colors"
                >
                  {contactInfo.phone.primary}
                </a>
              </li>
              <li className="flex items-center">
                <MessageCircle className="w-6 h-6 me-2 text-primary" />
                <a
                  href={contactInfo.social.whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-muted-foreground hover:text-primary transition-colors"
                >
                  WhatsApp
                </a>
              </li>
              <li className="flex items-center">
                <Send className="w-6 h-6 me-2 text-primary" />
                <a
                  href={contactInfo.social.telegram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-muted-foreground hover:text-primary transition-colors"
                >
                  @residence_oasis
                </a>
              </li>
{/*
              <li className="flex items-center">
                <Mail className="w-6 h-6 me-2 text-primary" />
                <span className="text-muted-foreground">info@residenceoasis.com</span>
              </li>
*/}
            </ul>
          </div>
        </div>

        <div className="border-t border-border pt-8 mt-8 text-center text-muted-foreground space-y-3">
          <nav aria-label={t.legal.label}>
            <ul className="flex flex-wrap justify-center gap-x-4 gap-y-2 text-sm">
              <li>
                <Link
                  viewTransition
                  to={loc("/legal/mentions-legales")}
                  className="hover:text-primary transition-colors"
                >
                  {t.legal.mentionsLegales.title}
                </Link>
              </li>
              <li>
                <Link
                  viewTransition
                  to={loc("/legal/confidentialite")}
                  className="hover:text-primary transition-colors"
                >
                  {t.legal.confidentialite.title}
                </Link>
              </li>
              <li>
                <Link
                  viewTransition
                  to={loc("/legal/conditions")}
                  className="hover:text-primary transition-colors"
                >
                  {t.legal.conditions.title}
                </Link>
              </li>
            </ul>
          </nav>
          <p>&copy; {currentYear} {siteConfig.name}. {t.footer.allRights}</p>
        </div>
      </div>
      {/* Decorative: the name is drawn by CSS from data-mark, so it is neither
          read aloud twice nor measured as body text. */}
      <div className="footer-mark" aria-hidden="true">
        <span data-mark={siteConfig.name} />
      </div>
    </footer>
  );
}
