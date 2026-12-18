import type { landingEn } from "./landing.en";

/**
 * Textes de la page d'accueil (français). Chaque fait vient des données du
 * propriétaire : 700 m et 10 minutes, 240 Mbps, l'acompte d'une nuit par CCP,
 * les 10 % dès 7 nuits, 20 km de Skikda et 100 km de Constantine. Les prix et
 * la note Google sont lus dans src/data au rendu, jamais écrits ici.
 */
export const landingFr: typeof landingEn = {
  hero: {
    titleLines: ["Appartements à Filfila,", "à 700\u00a0m de la mer"],
    lead: "Sept logements récents près de Skikda, du studio au F3 avec terrasse. Vous réservez en direct avec le propriétaire : une nuit d’acompte, le reste à l’arrivée.",
    book: "Réserver sur WhatsApp",
    browse: "Voir les appartements",
    beachValue: "700\u00a0m",
    beachLabel: "de la plage, 10 minutes à pied",
    ratingLabel: "sur Google",
    fromLabel: "la nuit, hors saison",
    imageAlt: "Plage de sable sur la côte de Filfila, les vagues au pied des collines",
  },
  statement: [
    { text: "Une résidence récente," },
    { text: "la plage à dix minutes à pied,", strong: true },
    { text: "la fibre à 240\u00a0Mbps, la climatisation neuve," },
    { text: "et un propriétaire qui vous répond en personne," },
    { text: "sur WhatsApp.", strong: true },
  ],
  board: {
    title: "Du studio au F3, sept appartements",
    lead: "Cuisine équipée, climatisation et Wi-Fi fibre dans chacun. Le prix suit la saison et baisse de 10\u00a0% dès 7 nuits.",
    label: "Les sept appartements",
    guests: "{n} personnes",
    size: "{n}\u00a0m²",
    from: "dès",
    perNight: "la nuit",
    currency: "Devise",
    dzd: "Dinars",
    eur: "Euros",
    approx: "Euros au taux de 250 DA, à titre indicatif.",
    all: "Comparer les sept appartements",
  },
  chapters: {
    title: "Une journée à Filfila",
    lead: "Presque tout se fait à pied : la mer, le parc aquatique, les restaurants du front de mer.",
    items: [
      {
        title: "Le matin, la plage à pied",
        text: "Sept cents mètres jusqu’à la plage de Jeanne d’Arc : dix minutes de marche, et la voiture reste garée.",
        alt: "La plage de Jeanne d’Arc vue du ciel, l’eau turquoise et les rangées de parasols",
      },
      {
        title: "L’après-midi, Rusica Park",
        text: "La résidence est entre Rusica Park et le Royal Tulip, près du parc aquatique Marina d’Or : les enfants ont de quoi faire.",
        alt: "Le parc aquatique de Rusica Park vu du ciel, les bassins et les toboggans",
      },
      {
        title: "Le soir, le front de mer",
        text: "Les parasols se replient, le soleil descend sur la baie, les restaurants de poisson ouvrent leurs terrasses.",
        alt: "La plage au coucher du soleil, les parasols face à une mer calme",
      },
      {
        title: "La nuit, chez vous",
        text: "Climatisation neuve dans chaque appartement, jacuzzi et sauna dans la suite F2, terrasse privée dans le F3.",
        alt: "Le salon d’un F2 sous une lumière chaude du soir, canapé et table basse",
      },
    ],
  },
  amenities: {
    title: "Ce que chaque séjour comprend",
  },
  reviews: {
    title: "Nos clients en parlent",
    rating: "{rating} sur 5 sur Google",
    readAll: "Lire les avis sur Google",
    translated: "Traduit du français",
  },
  where: {
    title: "Filfila, entre Skikda et la mer",
    lead: "Un quartier résidentiel calme et sécurisé, au bord de la Méditerranée.",
    stops: [
      { distance: "0\u00a0m", label: "Résidence Oasis" },
      { distance: "700\u00a0m", label: "La plage, 10 minutes à pied" },
      { distance: "20\u00a0km", label: "Skikda" },
      { distance: "100\u00a0km", label: "Constantine" },
    ],
    rulerLabel: "Distances depuis la résidence",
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
