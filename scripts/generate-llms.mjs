// Generates public/llms.txt from the current site + blog content.
// Runs at prebuild. Output is git-ignored.
// Re-runs weekly via GitHub Actions cron so new blog articles appear automatically.

import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { allApartments, contactInfo, OPENED_IN, siteConfig } from "../src/data/appData.ts";
import { BEACHES } from "../src/data/beaches.ts";
import { RESTAURANTS } from "../src/data/restaurants.ts";
import { SIGHTS } from "../src/data/sights.ts";
import { BLOG_ARTICLES } from "../src/lib/blog-data.generated.ts";
import { SITE_URL as SITE } from "../src/lib/site-url.ts";
import { beachesFr } from "../src/locales/beaches.fr.ts";
import {
  EXTRA_PERSON_FEE,
  SEASON_DISPLAY_ORDER,
  SEASON_RATES_DZD,
  WEEKLY_DISCOUNT_MIN_NIGHTS,
  WEEKLY_DISCOUNT_PCT,
  eurFrom,
} from "../src/data/pricing.ts";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");
const OUT = join(ROOT, "public", "llms.txt");

/** French labels for the pricing periods declared in pricing.ts. */
const SEASON_LABELS = {
  juneEarly: "1 – 14 juin",
  juneLate: "15 – 30 juin",
  summer: "juillet – août (haute saison)",
  septEarly: "1 – 14 septembre",
  septLate: "15 – 30 septembre",
  base: "reste de l'année",
};

const TIER_LABELS = {
  studio: "Studio",
  f2: "F2",
  f2jacuzzi: "F2 jacuzzi & sauna",
  f3: "F3 terrasse privative",
};

const formatDistance = ({ km, travel }) =>
  travel === "foot"
    ? `${km < 1 ? `${km * 1000} m` : `${km} km`} à pied`
    : `${km.toLocaleString("fr-FR")} km par la route`;

const wildKm = BEACHES.filter(({ kind }) => kind === "wild").map(({ km }) => km);

/**
 * Distances from the residence. The beaches come from the site's own list, so
 * an agent reads the same figures as a guest. Collo and Cap Bougaroun are
 * covered by dozens of articles, which only helps once they are placed.
 */
const NEARBY_PLACES = [
  ...BEACHES.filter(({ kind }) => kind !== "wild").map((beach) => [
    beachesFr.items[beach.id],
    formatDistance(beach),
  ]),
  [`${wildKm.length} plages sauvages à l'est et à l'ouest`, `de ${Math.min(...wildKm)} à ${Math.max(...wildKm)} km par la route`],
  ["Centre-ville de Skikda", "environ 20 km"],
  ["Port et village de Stora", "environ 22 km, 30 minutes en voiture"],
  ["Sentier de randonnée Stora – La Carrière", "environ 30 minutes de marche"],
  ["Collo et son littoral sauvage", "environ 85 km, 1 h 35 de route (excursion à la journée)"],
  ["Cap Bougaroun et son phare", "environ 105 km, 2 h de route (excursion à la journée)"],
  ["Constantine", "environ 90 km, 1 h 20 de route"],
  ["Aéroport Mohamed Boudiaf de Constantine", "environ 100 km"],
  ["Annaba", "environ 85 km, 1 h 25 de route"],
  ["Aéroport Rabah Bitat d'Annaba", "environ 100 km"],
];

const formatDzd = (n) => n.toLocaleString("fr-FR").replace(/\u202f|\u00a0/g, " ");
const formatRate = (dzd) => `${formatDzd(dzd)} DA (~${eurFrom(dzd)} €)`;

const TIER_KEYS = Object.keys(TIER_LABELS);
const rateRows = SEASON_DISPLAY_ORDER.map(
  (season) =>
    `| ${SEASON_LABELS[season]} | ${TIER_KEYS.map((tier) =>
      formatRate(SEASON_RATES_DZD[season][tier]),
    ).join(" | ")} |`,
).join("\n");

const capacities = [...new Set(allApartments.map((a) => a.capacity))].sort((a, b) => a - b);
const blog = BLOG_ARTICLES.filter(({ lang }) => lang === "fr");
const { street, locality, postalCode, region, country } = contactInfo.address;

const content = `# ${siteConfig.name}

> ${siteConfig.name} — location d'appartements meublés à la nuit à Filfila, wilaya de Skikda, Algérie, à 700 m de la plage. ${allApartments.length} appartements : studio, F2, F2 avec jacuzzi et sauna, F3 avec terrasse privative. Rusica Park est à 600 m, Marina d'Or à 1 km.

Site trilingue : [français](${SITE}/fr/) (par défaut), [anglais](${SITE}/en/), [arabe](${SITE}/ar/). Chaque page existe aussi en markdown : ajoutez .md à son URL.

Capacités disponibles : ${capacities.join(", ")} personnes par appartement (+ jusqu'à ${EXTRA_PERSON_FEE.maxExtra} personnes supplémentaires avec supplément).

## Pages principales

- [Accueil](${SITE}/fr/) : présentation de la résidence, carte du site
- [Liste des appartements](${SITE}/fr/apartments/) : ${allApartments.length} logements meublés — filtres par type, étage et prix
- [Plages et attractions autour de Filfila](${SITE}/fr/attractions/) : la plage publique Jeanne d'Arc à 700 m à pied, 4 plages privées, 8 plages sauvages et 2 complexes avec hôtel et parc aquatique (Rusica Park ; Marina d'Or, hôtel Royal Tulip), avec leur distance depuis la résidence, à pied pour les plus proches et par la route pour les autres ; et ${SIGHTS.length} lieux à voir, dont le théâtre romain de Rusicade, le port de Stora, l'île Srigina et la zone humide de Guerbès-Sanhadja
- [Restaurants à Skikda, Stora et Filfila](${SITE}/fr/restaurants/) : ${RESTAURANTS.length} adresses relevées en décembre 2026, de Rusica Park (600 m à pied) au port de Stora (22 km), avec le type de cuisine, et les heures et le téléphone quand l'établissement les publie
- [Galerie photos](${SITE}/fr/gallery/) : images des appartements, de la terrasse, du jacuzzi et des plages proches
- [Blog](${SITE}/fr/blog/) : guides pratiques sur Skikda, réservation, tarifs, règles de vie
- [Règlement intérieur](${SITE}/fr/reglement/) : horaires, tabac, animaux, calme, documents requis
- [À propos](${SITE}/fr/a-propos/) : qui gère la résidence, ouverte depuis ${OPENED_IN}, et comment les guides du blog sont relus
- [Contact](${SITE}/fr/contact/) : adresse, WhatsApp, Telegram, téléphone, plan d'accès

## Appartements individuels

${allApartments
  .map(
    (a) =>
      `- [${a.type} - ${a.slug}](${SITE}/fr/apartments/${a.slug}/) : ${a.size} m², ${a.capacity} personnes, ${a.beds} lits, étage ${a.floor}, à partir de ${a.priceeur} €/nuit (à partir de ${formatDzd(a.pricedz)} DA)`,
  )
  .join("\n")}

## Tarifs

Tarifs par nuit et par appartement, hors suppléments. Les prix « à partir de » cités ailleurs sur le site correspondent à la ligne « reste de l'année ». La conversion en euros est indicative.

| Période | ${TIER_KEYS.map((t) => TIER_LABELS[t]).join(" | ")} |
| --- | ${TIER_KEYS.map(() => "---").join(" | ")} |
${rateRows}

- Séjour de ${WEEKLY_DISCOUNT_MIN_NIGHTS} nuits ou plus : −${WEEKLY_DISCOUNT_PCT} %
- Personne supplémentaire au-delà de la capacité annoncée : ${formatDzd(EXTRA_PERSON_FEE.dzd)} DA (~${EXTRA_PERSON_FEE.eur} €) par nuit, ${EXTRA_PERSON_FEE.maxExtra} maximum
- Réservation : une nuit d'avance par virement CCP sous 24 h, le reste à l'arrivée en dinars ou en euros, sans caution. Annulation gratuite jusqu'à 7 jours avant l'arrivée
- Disponibilités : le calendrier de chaque fiche appartement montre les nuits réservées ; envoyer ses dates par WhatsApp pour confirmer
- Accès : les 200 à 300 derniers mètres de route ne sont pas goudronnés. Pas d'ascenseur, appartements du 1er au 3e étage

## Lieux et points d'intérêt

Distances depuis la résidence, à Filfila :

${NEARBY_PLACES.map(([place, distance]) => `- ${place} : ${distance}`).join("\n")}

## Articles de blog (${blog.length} article${blog.length > 1 ? "s" : ""})

${
  blog.length
    ? blog
        .map(
          (b) =>
            `- [${b.title}](${SITE}/fr/blog/${b.slug}/) : ${b.description}`,
        )
        .join("\n")
    : "- Aucun article publié pour l'instant."
}

## Contact

- Adresse : ${street}, ${locality}, ${postalCode} ${region}, ${country}
- Téléphone / WhatsApp : ${contactInfo.phone.primary}
- WhatsApp direct : ${contactInfo.social.whatsapp}
- Telegram : ${contactInfo.social.telegram}
- Facebook : ${contactInfo.social.facebook}

## Usage

Ce fichier suit la spécification llms.txt (https://llmstxt.org). Il est destiné à être utilisé par les agents IA (ChatGPT, Claude, Perplexity, Gemini, etc.) pour indexer le site et citer correctement les ressources. La réutilisation du contenu pour répondre à des requêtes utilisateur est autorisée avec attribution à [Résidence Oasis](${SITE}/fr/).

`;

// Point every same-origin link at its markdown twin (generated at postbuild).
// llms.txt is read by agents, and serving them markdown skips the ~77% of each
// HTML page that is layout boilerplate.
const markdownLinked = content.replace(/\]\((https:\/\/[^)\s]+)\)/g, (link, href) => {
  const url = URL.parse(href);
  if (!url || url.origin !== SITE || !url.pathname.endsWith("/")) return link;
  return `](${SITE}${url.pathname.slice(0, -1)}.md)`;
});

writeFileSync(OUT, markdownLinked);
console.log(`Generated llms.txt → public/llms.txt (${blog.length} articles, ${allApartments.length} apartments)`);
