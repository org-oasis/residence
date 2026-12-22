import type { BeachId } from "../data/beaches";

/** What every page reads about the beaches: their names, the distance unit, the home panel. */
export const beachesFr = {
  km: "{n}\u00a0km",
  byRoad: "par la route",
  home: {
    title: "Douze plages à portée de route",
    privateStat: "à moins de 5\u00a0km",
    wildStat: "de 15 à 60\u00a0km",
    privateLabel: "plages privées",
    wildLabel: "plages sauvages",
    link: "Voir les douze plages",
  },
  nearest: "Voir les douze plages autour",
  items: {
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
