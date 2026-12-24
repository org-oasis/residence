import type { BeachExtra, BeachId, BeachKind, BeachSide, ResortFeature, ResortId, RoadKind, Travel } from "../data/beaches";
import type { SightId, SightKind } from "../data/sights";

/** The beach guide's own copy, loaded with that page only. */
export const beachesPageFr = {
  title: "Plages et attractions autour de Filfila",
  lead: "Treize plages, de la grande plage Jeanne d’Arc aux criques sauvages, et deux complexes avec hôtel et parc aquatique. Et au-delà des plages, un théâtre romain, le port de Stora et des phares.",
  chips: {
    private: "{n} plages privées",
    wild: "{n} plages sauvages",
    range: "De {min} à {max}",
  },
  toCoast: "Voir la côte",
  via: {
    foot: { east: "à pied, côté est", west: "à pied, côté ouest" },
    road: { east: "par la route, côté est", west: "par la route, côté ouest" },
  } satisfies Record<Travel, Record<BeachSide, string>>,
  coast: {
    title: "La côte, depuis la résidence",
    lead: "À l’ouest jusqu’à Oued El Hdjar, à l’est jusqu’au cap de Fer, avec la plage Jeanne d’Arc, Rusica Park et Marina d’Or tout près. Choisissez un lieu pour le retrouver plus bas.",
    label: "Les plages et les complexes classés par distance depuis la résidence, de l’ouest à l’est",
    home: "Résidence Oasis",
    west: "Ouest",
    east: "Est",
    legendPrivate: "Plage privée",
    legendPublic: "Plage publique",
    legendWild: "Plage sauvage",
    legendResort: "Complexe hôtelier",
    note: "À pied pour les plus proches, par la route pour les autres. Pas à l’échelle.",
  },
  nextDoor: {
    title: "D’abord, la plage d’à côté",
    text: "Pas besoin de voiture pour le premier bain : la plage Jeanne d’Arc est à 600 m de la porte, dix minutes à pied.",
    stat: "600\u00a0m",
    statLabel: "à pied",
    link: "Lire le guide de la plage Jeanne d’Arc",
  },
  private: {
    title: "Plages privées, entrée payante",
    lead: "Des plages en concession, à quelques minutes de la résidence. L’accès se fait moyennant un droit d’entrée.",
  },
  wild: {
    title: "Plages sauvages et criques cachées",
    lead: "Plus loin, plus sauvages : certaines se méritent. Pour chacune, l’état de la route depuis la résidence.",
    east: "Côté est, vers le cap de Fer",
    west: "Côté ouest, vers Oued Bibi",
    swim: {
      text: "La baignade est interdite sur une partie de ces plages, et la liste change chaque été. Oued Saboune et Oued Tanji étaient interdites en 2023. Oued El Hdjar a été autorisée en 2025 et le cap de Fer en 2026. À Sophia, ne vous baignez pas : la plage n’est pas surveillée, plusieurs personnes s’y sont noyées et le wali l’a fermée à l’été 2022. Avant d’y aller, appelez la Protection civile au 14 ou au 1021.",
      link: "Plages autorisées et interdites",
    },
  },
  kind: { private: "Privée", public: "Publique", wild: "Sauvage" } satisfies Record<BeachKind, string>,
  side: { east: "Côté est", west: "Côté ouest" } satisfies Record<BeachSide, string>,
  road: {
    fee: "Entrée payante",
    paved: "Route propre et goudronnée",
    pavedThenWinding: "Route goudronnée, puis 20 minutes de virages",
    veryWinding: "Route très sinueuse",
    unknown: "État de la route non renseigné",
  } satisfies Record<RoadKind, string>,
  /** What the residence's own photo of a beach shows. */
  photoAlts: {
    "rusica-park": "Rusica Park vu du ciel, avec ses bâtiments, son parc aquatique et la plage",
    "royal-tulip": "Bassins et parasols de Marina d’Or vus du ciel, à côté de l’hôtel Royal Tulip",
  } as Partial<Record<BeachId, string>>,
  extras: {
    aquapark: "Parc aquatique",
    pool: "Piscine",
    wreck: "Épave d’un cargo",
    descent: "Point de descente",
  } satisfies Record<BeachExtra, string>,
  resorts: {
    title: "Deux complexes à deux pas",
    lead: "Chacun a son hôtel, son parc aquatique et sa plage privée, à quelques minutes à pied de la résidence. Demandez les jours d’ouverture des parcs avant d’y aller.",
    kind: "Complexe",
    items: {
      "rusica-park": { name: "Rusica Park", detail: "Hôtel et parc aquatique", alt: "Toboggans et bassins du parc aquatique de Rusica Park, bâtiments de l’hôtel et collines derrière" },
      "marina-dor": { name: "Marina d’Or", detail: "Hôtel Royal Tulip et parc aquatique", alt: "Parc aquatique de Marina d’Or vu du ciel, avec ses toboggans colorés et ses bassins" },
    } satisfies Record<ResortId, { name: string; detail: string; alt: string }>,
    features: { hotel: "Hôtel", aquapark: "Parc aquatique", privateBeach: "Plage privée" } satisfies Record<ResortFeature, string>,
    toBeach: "Voir sa plage privée",
  },
  sights: {
    title: "À voir au-delà des plages",
    lead: "Un théâtre romain, un port de pêche, une île avec son phare et une zone humide protégée : huit lieux autour de Skikda, avec leur distance depuis la résidence quand elle est connue.",
    kind: {
      heritage: "Patrimoine",
      town: "Ville",
      harbour: "Port",
      walk: "Marche",
      island: "Île",
      nature: "Nature",
      lighthouse: "Phare",
    } satisfies Record<SightKind, string>,
    items: {
      "theatre-romain": { name: "Théâtre romain de Rusicade", trip: "environ 25 minutes en voiture", text: "Construit à flanc de colline sous l’empereur Hadrien, au IIe siècle, il pouvait accueillir 5 000 à 6 000 spectateurs. L’organisme public chargé du site (OGEBC) a annoncé sa réouverture aux visiteurs le 20 novembre 2026." },
      "centre-ville": { name: "Centre historique de Skikda", trip: "environ 25 minutes en voiture", text: "Le théâtre régional et la gare sont classés parmi les biens culturels protégés, l’un depuis 2016, l’autre depuis 2017. Le palais Meriem Azza est inscrit à l’inventaire du ministère de la Culture." },
      stora: { name: "Port et corniche de Stora", trip: "un peu moins de 30 minutes en voiture", text: "Un port de pêche et un quartier côtier à l’ouest de la ville, au bout de la corniche de Skikda, avec des plages et des restaurants de poisson." },
      "la-carriere": { name: "Sentier Stora – La Carrière", trip: "", text: "Environ 30 minutes de marche entre Stora et la plage de La Carrière. En 2026, les forêts ont été fermées au public du 1er mai à la fin d’octobre à cause des incendies : renseignez-vous avant de partir." },
      srigina: { name: "Île Srigina et son phare", trip: "", text: "Une île face à la côte de Skikda, que l’on rejoint seulement en bateau. Son phare date de 1906 et sa tour mesure 14,3 m." },
      guerbes: { name: "Forêt et zone humide de Guerbès", trip: "environ 30 minutes en voiture", text: "À côté de la forêt, le complexe de Guerbès-Sanhadja : des dunes, des lacs et des marais inscrits sur la liste Ramsar depuis 2001. On y trouve des canards rares, dont le fuligule nyroca et l’érismature à tête blanche." },
      "phare-cap-de-fer": { name: "Phare du cap de Fer", trip: "", text: "Il domine la plage du même nom, à El Marsa. Construit en 1907, il a une tour de 20,55 m et sa lumière porte à 22 milles nautiques." },
      collo: { name: "Collo", trip: "1 h 35 en voiture", text: "Une ville côtière à l’ouest de Skikda, avec son port, ses plages et les forêts qui l’entourent. Prévoyez la journée." },
    } satisfies Record<SightId, { name: string; trip: string; text: string }>,
  },
  eat: {
    title: "Et pour manger ?",
    text: "Les premières tables sont à 600 m à pied, et le port de pêche de Stora à 22 km. Nous avons relevé {n} adresses, avec le type de cuisine et le téléphone quand l’établissement le publie.",
    link: "Voir les restaurants",
  },
  readGuide: "Lire le guide",
  tips: {
    title: "Avant de prendre la route",
    items: [
      { title: "Des routes en lacets", text: "Vers Oued Saboune, Sophia et le cap de Fer, la route enchaîne les virages. Partez tôt et sans vous presser." },
      { title: "Une route jusqu’au cap de Fer", text: "En 2026, la commune d’El Marsa a fait réaliser la route qui mène à la plage, avec un poste de la Protection civile et un de la Gendarmerie." },
      { title: "L’essentiel dans le coffre", text: "Pour les plages sauvages, prévoyez de l’eau, de l’ombre et un sac pour repartir sans rien laisser." },
    ],
  },
  guides: {
    title: "À lire avant la plage",
    lead: "Les plus belles plages, Rusica Park, la surveillance et les heures sans la foule.",
  },
};
