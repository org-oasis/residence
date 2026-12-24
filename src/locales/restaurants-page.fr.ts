import type { Cuisine, RestaurantArea, RestaurantId } from "../data/restaurants";

/** The restaurants page's own copy, loaded with that page only. */
export const restaurantsPageFr = {
  title: "Restaurants à Skikda, Stora et Filfila",
  lead: "{n} adresses pour manger près de la résidence ou en ville, de la plus proche à la plus éloignée. Nous les avons relevées en décembre 2026, avec la note Google du restaurant ou de son complexe à cette date, s’il en avait une.",
  chips: { walk: "Dès {distance} à pied", kinds: "Poisson, grillades, burgers", count: "{n} adresses" },
  toList: "Voir les adresses",
  distance: { foot: "à pied de la résidence", road: "de la résidence, par la route" },
  phone: "Appeler {name}",
  /** The rating of a place on Google, which links to its listing; `unrated` when nobody has reviewed it. */
  google: { outOf: "sur 5 sur Google", unrated: "Pas encore de note", link: "Google Maps" },
  /** `alt` describes the residence's own photo of the place, `link` leads to its guide: empty where there is none. */
  areas: {
    "rusica-park": {
      title: "Rusica Park, à 600 m à pied",
      text: "Le village de vacances voisin annonce sur son site des buffets, du poisson, des grillades et des plats traditionnels, avec un snack pour les journées au parc aquatique.",
      alt: "Rusica Park vu du ciel, avec ses bâtiments, son parc aquatique et la plage",
      link: "Lire le guide de Rusica Park",
    },
    "royal-tulip": {
      title: "Royal Tulip et Marina d’Or, à 1 km à pied",
      text: "L’hôtel de Marina d’Or a trois restaurants : un méditerranéen, un italien et une adresse de viandes grillées.",
      alt: "Le parc aquatique de Marina d’Or vu du ciel, à côté de l’hôtel Royal Tulip",
      link: "",
    },
    "larbi-ben-mhidi": {
      title: "Plage Larbi Ben M’hidi",
      text: "Deux hôtels de la côte Jeanne d’Arc tiennent aussi un restaurant avec terrasse. Une adresse de burgers se trouve à moins d’un kilomètre de la résidence.",
      alt: "",
      link: "Découvrir le quartier Jeanne d’Arc",
    },
    skikda: {
      title: "Skikda, à 25 minutes en voiture",
      text: "Des restaurants d’abord, puis les burgers et la restauration rapide. Nos guides expliquent comment choisir une table et prévoir son budget.",
      alt: "",
      link: "Restaurants halal à Skikda : le guide",
    },
    stora: {
      title: "Stora, le port de pêche",
      text: "À l’ouest de Skikda, un peu moins de 30 minutes en voiture depuis la résidence. L’Office national algérien du tourisme cite Stora pour ses plages et ses restaurants de poisson.",
      alt: "",
      link: "Où manger du poisson frais à Stora",
    },
  } satisfies Record<RestaurantArea, { title: string; text: string; alt: string; link: string }>,
  cuisines: {
    algerian: "Cuisine algérienne",
    traditional: "Cuisine traditionnelle",
    international: "Cuisine internationale",
    mediterranean: "Cuisine méditerranéenne",
    italian: "Cuisine italienne",
    fish: "Poisson et fruits de mer",
    grill: "Grillades",
    chicken: "Poulet",
    pizza: "Pizzas",
    snack: "Café, snack",
    iceCream: "Glaces",
    burger: "Burgers",
    fastFood: "Restauration rapide",
    american: "Cuisine américaine",
    thai: "Cuisine thaïe",
  } satisfies Record<Cuisine, string>,
  /** Only for the places that say more than the kind of food. */
  details: {
    "el-qaada": "Plats traditionnels sous une kheima, face à la Méditerranée et au coucher du soleil.",
    "le-grand-bleu": "Buffets de spécialités locales et internationales, en salle ou en terrasse.",
    simbad: "Café-restaurant du village de vacances.",
    "snack-aqua-park": "Pour une pause pendant la journée au parc aquatique.",
    symphony: "La carte comprend un menu enfant.",
    "toscana-mia": "Plats italiens et locaux, cuits au feu de bois.",
    "steak-house": "Viandes grillées et fruits de mer.",
    "la-fontaine": "Au buffet ou à la carte, avec une terrasse. Son menu en ligne indique 11 h à 23 h, tous les jours.",
    "le-titanic": "150 couverts, en salle et sur la terrasse. L’hôtel ne précise pas sa carte.",
    "kings-corner": "23 place de l’abattoir, Beni Malek. Déjeuner de 12\u00a0h à 14\u00a0h, dîner de 19\u00a0h\u00a030 à 22\u00a0h\u00a030, tous les jours. La note Google est celle de l’hôtel.",
    "mama-louiza": "Sur la corniche. Soupe de poisson, riz et spaghettis aux fruits de mer, couscous aux crevettes, mérou : la carte décrite par Ultra Algeria en août 2024.",
    pacifique: "Sur la corniche, entre Skikda et Stora.",
    "twenty-one-burger": "À environ 900 m de la résidence à vol d’oiseau.",
    "steak-house-safari": "À El Hadaiek, au sud de Skikda.",
    "smash-haus": "Livraison de repas, selon sa fiche Google.",
    "big-burger-new": "Burgers et chapati tunisien.",
    "oued-mdini": "Au Ravin des Lions, au nord de Stora.",
  } satisfies Partial<Record<RestaurantId, string>>,
  tips: {
    title: "Avant de vous mettre en route",
    items: [
      { title: "Appelez d’abord", text: "Rusica Park et le Royal Tulip sont des établissements hôteliers. Demandez s’ils servent les personnes qui n’y logent pas." },
      { title: "Des horaires qui bougent", text: "Les heures données ici sont celles annoncées par les établissements. Elles peuvent changer avec la saison et pendant le ramadan." },
      { title: "Ou cuisinez sur place", text: "La résidence n’a pas de restaurant, mais chaque appartement a une cuisine avec réfrigérateur, four et plaques." },
    ],
  },
  faq: {
    title: "Questions fréquentes",
    items: [
      { question: "Où manger à pied depuis la résidence ?", answer: "À Rusica Park, à 600 m, et au Royal Tulip, à 1 km. Appelez avant de partir pour savoir s’ils acceptent les personnes qui n’y logent pas." },
      { question: "Où manger du poisson près de Skikda ?", answer: "À Stora, le port de pêche, à 22 km de la résidence. Plus près, Mars Sur Mer à Rusica Park, Steak House au Royal Tulip et La Fontaine à Larbi Ben M’hidi annoncent aussi du poisson ou des fruits de mer." },
      { question: "Où manger un burger à Skikda ?", answer: "En ville, MY Burger, King Burger Ski, Tommy Burger, Parina Burger, Big Burger New, L’Austral Burger, House of Burgers et WestBurger. Plus près de la résidence, Twenty One Burger est à environ 900 m à vol d’oiseau." },
      { question: "Combien coûte un repas au restaurant à Skikda ?", answer: "Nous ne publions pas de prix ici, car ils changent souvent. Notre guide des prix, plus bas sur cette page, aide à prévoir un budget. Demandez la carte du jour par téléphone." },
      { question: "Y a-t-il un restaurant à la résidence ?", answer: "Non, la résidence propose uniquement l’hébergement. Chaque appartement a sa propre cuisine." },
    ],
  },
  guides: {
    title: "À lire avant de passer à table",
    lead: "Choisir un restaurant, prévoir son budget et trouver du poisson frais.",
  },
};
