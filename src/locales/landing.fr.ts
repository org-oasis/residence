import type { landingEn } from "./landing.en";

/**
 * Textes de la page d'accueil (français). Chaque fait vient des données du
 * propriétaire : 700 m et 10 minutes, 240 Mbps, l'acompte d'une nuit par CCP,
 * les 10 % dès 7 nuits, 20 km de Skikda et 90 km de Constantine. Les prix et
 * la note Google sont lus dans src/data au rendu, jamais écrits ici.
 */
export const landingFr: typeof landingEn = {
  hero: {
    titleLines: ["Location d’appartements", "à Filfila, Skikda"],
    lead: "Résidence Oasis : sept appartements meublés, du studio au F3 avec terrasse, à dix minutes à pied de la plage.",
    book: "Réserver sur WhatsApp",
    browse: "Voir les appartements",
    beachValue: "700\u00a0m",
    beachLabel: "de la plage",
    ratingLabel: "sur Google",
    fromLabel: "la nuit, hors saison",
    imageAlt: "Vue aérienne de la plage de Jeanne d’Arc et de son eau turquoise à Filfila",
  },
  statement: {
    title: "Comme chez vous, en vacances",
    text: "Une cuisine équipée, la climatisation et la fibre à 240\u00a0Mbps. Réservez directement avec le propriétaire, avec une nuit d’acompte et le reste à l’arrivée.",
  },
  board: {
    title: "Sept appartements à comparer",
    lead: "Comparez les surfaces, les capacités et les prix à la nuit. Profitez de 10\u00a0% de remise dès 7 nuits.",
    label: "Les sept appartements",
    guests: "{n} personnes",
    size: "{n}\u00a0m²",
    from: "dès",
    perNight: "la nuit",
    summer: "{price} en juillet et août",
    currency: "Devise",
    dzd: "Dinars",
    eur: "Euros",
    approx: "Euros au taux de 250 DA, à titre indicatif.",
    all: "Comparer les sept appartements",
  },
  chapters: {
    title: "Une journée à Filfila",
    lead: "Du premier bain au retour à l’appartement.",
    choose: "Choisir un moment",
    unavailable: "Photo indisponible",
    items: [
      {
        label: "Matin",
        title: "Le premier bain",
        text: "La plage de Jeanne d’Arc est à dix minutes à pied. Pas besoin de la voiture pour aller se baigner.",
        alt: "La plage de Jeanne d’Arc vue du ciel, l’eau turquoise et les rangées de parasols",
      },
      {
        label: "Après-midi",
        title: "Un après-midi au parc aquatique",
        text: "Direction les bassins et les toboggans. La résidence est entre Rusica Park et le Royal Tulip, près de Marina d’Or.",
        alt: "Le parc aquatique de Marina d’Or vu du ciel, les bassins et les toboggans",
      },
      {
        label: "Soir",
        title: "Le coucher du soleil",
        text: "Regardez le soleil descendre, puis dînez dans un restaurant des environs ou dans votre cuisine.",
        alt: "La plage au coucher du soleil, les parasols face à une mer calme",
      },
      {
        label: "Nuit",
        title: "De retour à l’appartement",
        text: "Retrouvez la fraîcheur de votre appartement. La suite F2 a son jacuzzi et son sauna, le F3 sa terrasse privée.",
        alt: "Le salon d’un F2 sous une lumière chaude du soir, canapé et table basse",
      },
    ],
  },
  amenities: {
    title: "Dans l’appartement et à côté",
  },
  reviews: {
    title: "Nos clients en parlent",
    rating: "{rating} sur 5 sur Google",
    translated: "Traduit du français",
    googleTranslated: "Traduit par Google",
    source: "Avis publiés sur",
  },
  where: {
    title: "Filfila, entre Skikda et la mer",
    lead: "Un quartier résidentiel calme, à 700\u00a0m de la plage et à 20\u00a0km du centre de Skikda.",
    arrival: "Arrivée dès 14\u00a0h",
    departure: "Départ avant midi",
    address: "Adresse",
    openMap: "Ouvrir dans Google Maps",
  },
  close: {
    title: "Envoyez-nous vos dates",
    lead: "Une nuit réglée par CCP confirme la réservation. Le solde se paie à l’arrivée, en dinars ou en euros, sans caution.",
    call: "Appeler le {phone}",
  },
};
