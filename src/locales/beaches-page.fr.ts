import type { BeachExtra, BeachKind, BeachSide, ResortFeature, ResortId, RoadKind, Travel } from "../data/beaches";

/** The beach guide's own copy, loaded with that page only. */
export const beachesPageFr = {
  title: "Plages et attractions autour de Filfila",
  lead: "Treize plages, de la grande plage Jeanne d’Arc aux criques sauvages, et deux complexes avec hôtel, dont un parc aquatique. Les plus proches se rejoignent à pied, les autres par la route.",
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
    text: "Pas besoin de voiture pour le premier bain : la plage Jeanne d’Arc est à 700 m de la porte, dix minutes à pied.",
    stat: "700\u00a0m",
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
      text: "La baignade est interdite sur une partie de ces plages. Oued Saboune, Oued Tanji et Oued El Hdjar étaient sur la liste des plages interdites de 2023, et cette liste change chaque été. Avant d’y aller, appelez la Protection civile au 14 ou au 1021.",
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
    pavedThenVeryWindingWalk: "Route goudronnée, puis 20 minutes très sinueuses et un peu de marche",
    unknown: "État de la route non renseigné",
  } satisfies Record<RoadKind, string>,
  extras: {
    aquapark: "Parc aquatique",
    pool: "Piscine",
    wreck: "Épave d’un cargo",
    fourByFour: "4x4 conseillé",
    descent: "Point de descente",
  } satisfies Record<BeachExtra, string>,
  resorts: {
    title: "Deux complexes à deux pas",
    lead: "Un hôtel, un parc aquatique, une plage privée : de quoi remplir une journée à quelques minutes de la résidence.",
    kind: "Complexe",
    items: {
      "rusica-park": { name: "Rusica Park", detail: "Hôtel et parc aquatique" },
      "marina-dor": { name: "Marina d’Or", detail: "Hôtel Royal Tulip" },
    } satisfies Record<ResortId, { name: string; detail: string }>,
    features: { hotel: "Hôtel", aquapark: "Parc aquatique", privateBeach: "Plage privée" } satisfies Record<ResortFeature, string>,
    toBeach: "Voir sa plage privée",
  },
  readGuide: "Lire le guide",
  tips: {
    title: "Avant de prendre la route",
    items: [
      { title: "Des routes en lacets", text: "Vers Oued Saboune, Sophia et le cap de Fer, la route enchaîne les virages. Partez tôt et sans vous presser." },
      { title: "Le cap de Fer en 4x4", text: "Après la route goudronnée, vingt minutes très sinueuses puis un peu de marche : un 4x4 est conseillé." },
      { title: "L’essentiel dans le coffre", text: "Pour les plages sauvages, prévoyez de l’eau, de l’ombre et un sac pour repartir sans rien laisser." },
    ],
  },
  guides: {
    title: "À lire avant la plage",
    lead: "Les plus belles plages, Rusica Park, la surveillance et les heures sans la foule.",
  },
};
