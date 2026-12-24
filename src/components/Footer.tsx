
import { useSyncExternalStore } from "react";
import { Link } from "react-router";
import { Facebook, MessageCircle, Send, Phone, MapPin } from "@/components/icons";
import { phoneHref, telegramHref, whatsappHref } from "@/components/kit/contact-links";
import { useLanguage } from "@/contexts/LanguageContext";
import { useLocalizedHref } from "@/lib/i18n";
import { contactInfo, googleMapsUrl, siteConfig } from "@/data/appData";

const BUILD_YEAR = Number(import.meta.env.VITE_BUILD_YEAR) || new Date().getFullYear();
const noSubscription = () => () => {};
const visitorYear = () => new Date().getFullYear();
const builtYear = () => BUILD_YEAR;

interface FooterLinksProps {
  title: string;
  links: readonly { name: string; path: string }[];
}

function FooterLinks({ title, links }: FooterLinksProps) {
  return (
    <div>
      <h2 className="text-xl font-bold mb-4">{title}</h2>
      <ul className="space-y-2 pointer-coarse:space-y-0">
        {links.map((link) => (
          <li key={link.path}>
            <Link
              viewTransition
              to={link.path}
              className="inline-flex items-center text-muted-foreground hover:text-primary transition-colors pointer-coarse:min-h-11"
            >
              {link.name}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Footer() {
  const { t } = useLanguage();
  const loc = useLocalizedHref();
  // Hydrate with the year the page was built in, then show the visitor's:
  // a page built in December and read in January must not mismatch.
  const currentYear = useSyncExternalStore(noSubscription, visitorYear, builtYear);

  return (
    <footer className="bg-card text-card-foreground pt-[calc(var(--section-gap)-var(--shore-above))] pb-8 border-t bbar-room">
      <div className="container">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-8 sm:gap-x-8 mb-12">
          <div className="col-span-2 lg:col-span-1">
            <h2 className="text-xl font-bold mb-4">{siteConfig.name}</h2>
            <p className="text-muted-foreground mb-4">
              {t.footer.description}
            </p>
            <div className="-ms-3 flex">
              <a target="_blank" rel="noopener noreferrer" href={contactInfo.social.facebook} className="grid size-11 place-items-center text-muted-foreground hover:text-primary transition-colors">
                <Facebook size={20} />
                <span className="sr-only">Facebook</span>
              </a>
              <a target="_blank" rel="noopener noreferrer" href={whatsappHref(t.contact.message)} className="grid size-11 place-items-center text-muted-foreground hover:text-primary transition-colors">
                <MessageCircle size={20} />
                <span className="sr-only">WhatsApp</span>
              </a>
              <a target="_blank" rel="noopener noreferrer" href={telegramHref(t.contact.message)} className="grid size-11 place-items-center text-muted-foreground hover:text-primary transition-colors">
                <Send size={20} />
                <span className="sr-only">Telegram</span>
              </a>
            </div>
          </div>

          <FooterLinks
            title={t.footer.quickLinks}
            links={[
              { name: t.nav.home, path: loc("/") },
              { name: t.nav.apartments, path: loc("/apartments") },
              { name: t.nav.gallery, path: loc("/gallery") },
              { name: t.nav.contact, path: loc("/contact") },
            ]}
          />

          <FooterLinks
            title={t.footer.usefulLinks}
            links={[
              { name: t.nav.attractions, path: loc("/attractions") },
              { name: t.nav.restaurants, path: loc("/restaurants") },
              { name: t.nav.blog, path: loc("/blog") },
              { name: t.nav.reglement, path: loc("/reglement") },
              { name: t.nav.about, path: loc("/a-propos") },
            ]}
          />

          <div className="col-span-2 lg:col-span-1">
            <h2 className="text-xl font-bold mb-4">{t.footer.contact}</h2>
            <ul className="space-y-3 pointer-coarse:space-y-1">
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
                  href={phoneHref()}
                  dir="ltr"
                  className="inline-flex items-center text-muted-foreground hover:text-primary transition-colors pointer-coarse:min-h-11"
                >
                  {contactInfo.phone.primary}
                </a>
              </li>
              <li className="flex items-center">
                <MessageCircle className="w-6 h-6 me-2 text-primary" />
                <a
                  href={whatsappHref(t.contact.message)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center text-muted-foreground hover:text-primary transition-colors pointer-coarse:min-h-11"
                >
                  WhatsApp
                </a>
              </li>
              <li className="flex items-center">
                <Send className="w-6 h-6 me-2 text-primary" />
                <a
                  href={telegramHref(t.contact.message)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center text-muted-foreground hover:text-primary transition-colors pointer-coarse:min-h-11"
                >
                  @residence_oasis
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-border pt-8 mt-8 text-center text-muted-foreground space-y-3">
          <nav aria-label={t.legal.label}>
            <ul className="flex flex-wrap justify-center gap-x-4 gap-y-2 text-sm pointer-coarse:gap-y-0">
              <li>
                <Link
                  viewTransition
                  to={loc("/legal/mentions-legales")}
                  className="inline-flex items-center hover:text-primary transition-colors pointer-coarse:min-h-11"
                >
                  {t.legal.mentionsLegales.title}
                </Link>
              </li>
              <li>
                <Link
                  viewTransition
                  to={loc("/legal/confidentialite")}
                  className="inline-flex items-center hover:text-primary transition-colors pointer-coarse:min-h-11"
                >
                  {t.legal.confidentialite.title}
                </Link>
              </li>
              <li>
                <Link
                  viewTransition
                  to={loc("/legal/conditions")}
                  className="inline-flex items-center hover:text-primary transition-colors pointer-coarse:min-h-11"
                >
                  {t.legal.conditions.title}
                </Link>
              </li>
            </ul>
          </nav>
          <p>&copy; {currentYear} {siteConfig.name}. {t.footer.allRights}</p>
        </div>
      </div>
    </footer>
  );
}
