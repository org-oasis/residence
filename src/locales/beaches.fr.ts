import type { BeachId, Travel } from "../data/beaches";

/** What every page reads about the beaches: their names, the distance unit, the home panel. */
export const beachesFr = {
  km: "{n}\u00a0km",
  m: "{n}\u00a0m",
  by: { foot: "à pied", road: "par la route" } satisfies Record<Travel, string>,
  home: {
    title: "La plage Larbi Ben M’hidi (côté Jeanne d’Arc) à 600\u00a0m, et douze autres autour",
    privateStat: "à moins de 5\u00a0km",
    wildStat: "de 15 à 59\u00a0km",
    privateLabel: "plages privées",
    wildLabel: "plages sauvages",
    link: "Voir toutes les plages",
  },
  nearest: "Voir toutes les plages autour",
  items: {
    "jeanne-darc": "Plage Jeanne d’Arc",
    "royal-tulip": "Plage privée du Royal Tulip",
    "rusica-park": "Plage privée Rusica Park",
    "belle-vue": "Plage privée de l’hôtel Belle Vue",
    "la-piscine": "La Piscine Beach",
    "oued-saboune": "Oued Saboune",
    sophia: "Plage Sophia",
    "guerbaz-1": "Plage Guerbaz n°\u00a01",
    "kef-fatma": "Plage Kef Fatma",
    "cap-de-fer": "Plage du cap de Fer",
    "oued-bibi": "Plage Oued Bibi",
    "oued-el-hdjar": "Plage Oued El Hdjar",
    "oued-tanji": "Plage Oued Tanji",
  } satisfies Record<BeachId, string>,
};
