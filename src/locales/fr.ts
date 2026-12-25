import { OPENED_IN, PRICE_DZD_MIN } from "../data/appData";
import { landingFr } from "./landing.fr";
import { kitFr } from "./kit.fr";
import { beachesFr } from "./beaches.fr";

export const fr = {
  landing: landingFr,
  kit: kitFr,
  beaches: beachesFr,
  seo: {
    home: {
      title: "Location appartement Skikda, plage à 600 m | Résidence Oasis",
      description: `Studio, F2 avec jacuzzi ou F3 avec terrasse à Filfila, Skikda, 600 m de la plage. Fibre, clim, parking. Réservation WhatsApp, dès ${PRICE_DZD_MIN.toLocaleString("fr-FR")} DA la nuit.`
    },
    apartments: {
      title: "Appartements à louer à Skikda : studio, F2, F3 | Résidence Oasis",
      description: `Appartements à louer à la nuit à Filfila, Skikda, à 600 m de la plage : studio, F2, F2 avec jacuzzi, F3 avec terrasse. Dès ${PRICE_DZD_MIN.toLocaleString("fr-FR")} DA hors saison.`
    },
    gallery: {
      title: "Galerie photos des appartements | Résidence Oasis",
      description: "La Résidence Oasis en images : les sept appartements meublés, la terrasse, le jacuzzi et les plages de Filfila, près de Skikda."
    },
    contact: {
      title: "Contact, accès et FAQ | Résidence Oasis Skikda",
      description: "Téléphone, WhatsApp, Telegram, adresse et plan d'accès à Filfila, Skikda. Heures d'arrivée et de départ, parking, restaurants, personnes en plus."
    },
    notFound: {
      title: "Page introuvable | Résidence Oasis",
      description: "La page demandée n'existe pas. Retournez à l'accueil pour découvrir nos hébergements."
    },
    attractions: {
      title: "Plages et attractions à Skikda et Filfila | Résidence Oasis",
      description: "13 plages, de Jeanne d’Arc à 600 m au cap de Fer, Rusica Park, Marina d’Or, le port de Stora, le théâtre romain : distances et photos."
    },
    restaurants: {
      title: "Restaurants à Skikda, Stora et Filfila | Résidence Oasis",
      description: "40 adresses à Skikda, Stora et Filfila : poisson, grillades, pizzas, cuisine algérienne. Spécialités, note Google et téléphone de chaque restaurant."
    },
    reglement: {
      title: "Règlement intérieur | Résidence Oasis Skikda",
      description: "Règlement intérieur de la Résidence Oasis : horaires, tabac, animaux, calme, événements, documents requis et règles de vie commune."
    },
    about: {
      title: "À propos de la résidence | Résidence Oasis Skikda",
      description: `Qui gère la Résidence Oasis à Filfila, près de Skikda : sept appartements meublés, ouverts depuis ${OPENED_IN}, et comment nos guides sont relus.`
    },
    blog: {
      name: "Blog Skikda : guides, plages et bons plans",
      title: "Blog Skikda : guides, plages et bons plans | Résidence Oasis",
      description: "Conseils pratiques pour préparer votre séjour à Skikda : où loger, que faire, plages, transports, gastronomie et bons plans."
    },
    blogArticleSuffix: "| Blog Résidence Oasis",
    brandSuffix: "| Résidence Oasis",
    apartmentMeta: "{label} · {name}, à louer à la nuit à Filfila, Skikda : {guests} pers., {size} m², {floor}, 600 m de la plage. Dès {price} hors saison.",
    /** Search titles by kind of apartment: the words people type, then what tells it apart. */
    apartmentTitles: {
      studio: "Studio à louer à Skikda, {guests} personnes (N°{id})",
      f2: "F2 à louer à Skikda, {floor}, {size} m² (N°{id})",
      f2jacuzzi: "F2 avec jacuzzi et sauna à Skikda, {guests} personnes",
      f3: "F3 avec terrasse à Skikda, {guests} personnes",
    },
    legal: {
      mentionsLegales: {
        title: "Mentions légales | Résidence Oasis Skikda",
        description: "Mentions légales de la Résidence Oasis : éditeur du site, hébergement, propriété intellectuelle et coordonnées de contact."
      },
      confidentialite: {
        title: "Politique de confidentialité | Résidence Oasis Skikda",
        description: "Comment la Résidence Oasis collecte, utilise et protège vos données personnelles lors de votre réservation par WhatsApp ou Telegram."
      },
      conditions: {
        title: "Conditions générales de vente | Résidence Oasis Skikda",
        description: "Conditions de réservation, acompte CCP, annulation, check-in/check-out et règles de séjour à la Résidence Oasis à Filfila, Skikda."
      }
    }
  },
  a11y: {
    skipToContent: "Aller au contenu principal",
    close: "Fermer",
  },
  nav: {
    home: "Accueil",
    apartments: "Appartements",
    gallery: "Galerie",
    contact: "Contact",
    attractions: "Attractions",
    restaurants: "Restaurants",
    blog: "Blog",
    reglement: "Règlement",
    about: "À propos"
  },
  reglement: {
    title: "Règlement intérieur",
    subtitle: "Règles de vie pour un séjour agréable à la Résidence Oasis",
    intro: "Le présent règlement intérieur s'applique à tous les voyageurs séjournant dans les appartements de la Résidence Oasis. Il vise à garantir le confort, la sécurité et la tranquillité de chacun. Sa lecture et son acceptation sont implicites au moment de la réservation.",
    acknowledgement: "Le non-respect de ces règles peut entraîner l'expulsion immédiate sans remboursement. En cas de doute ou de demande spécifique, contactez-nous via WhatsApp, Telegram ou téléphone.",
    sections: {
      checkInOut: {
        title: "Heures d'arrivée et de départ",
        body: "L'arrivée se fait à partir de 14h00. Le départ doit être effectué avant 12h00 (midi). Une arrivée anticipée ou un départ tardif peuvent être organisés selon la disponibilité, sur demande au moins 24h à l'avance."
      },
      smoking: {
        title: "Interdiction de fumer à l'intérieur",
        body: "Il est strictement interdit de fumer à l'intérieur des appartements (cigarettes, chicha, cigarette électronique). Seules les terrasses sont autorisées, à condition de respecter le voisinage et de jeter les mégots dans les cendriers prévus."
      },
      pets: {
        title: "Animaux de compagnie",
        body: "Les animaux de compagnie ne sont pas admis dans les appartements ni dans les parties communes de la résidence. Cette mesure garantit l'hygiène et le confort de tous les voyageurs, notamment ceux souffrant d'allergies."
      },
      noise: {
        title: "Calme et tranquillité",
        body: "Le calme doit être respecté entre 22h00 et 7h00 du matin. Les volumes sonores (musique, télévision, conversations) doivent rester modérés à toute heure pour préserver le repos des autres résidents."
      },
      events: {
        title: "Événements et fêtes",
        body: "Les fêtes, soirées et rassemblements ne sont pas autorisés. Une réception familiale (mariage, fiançailles, aqiqa, anniversaire) n'est possible qu'avec l'accord préalable du propriétaire, à demander avant de réserver. Le nombre d'occupants ne doit jamais dépasser la capacité indiquée à la réservation."
      },
      documents: {
        title: "Livret de famille pour les couples",
        body: "Pour les couples, la présentation du livret de famille ou d'un acte de mariage est obligatoire et non négociable, conformément à la réglementation en vigueur en Algérie. Cette pièce doit être valide et lisible."
      },
      damages: {
        title: "Entretien et signalement",
        body: "Aucune caution n'est demandée. En contrepartie, nous comptons sur chaque voyageur pour traiter le logement et son équipement avec soin. Si une chose ne fonctionne pas ou se casse durant le séjour, signalez-le immédiatement par WhatsApp ou téléphone."
      },
      neighbourhood: {
        title: "Respect du voisinage et des parties communes",
        body: "Les couloirs, escaliers, parking et espaces extérieurs sont à partager dans le respect mutuel. Aucune nuisance, aucun dépôt d'objets personnels et aucune activité commerciale ne sont tolérés dans les parties communes."
      }
    }
  },
  about: {
    title: "À propos de la Résidence Oasis",
    subtitle: `Sept appartements meublés à Filfila, ouverts aux voyageurs depuis ${OPENED_IN}.`,
    logoAlt: "Logo de la Résidence Oasis",
    host: {
      name: "Sid-Ali",
      role: "Copropriétaire de la Résidence Oasis",
      text: "Pour réserver ou poser une question, vous parlez directement avec un propriétaire, par WhatsApp, Telegram ou téléphone. Il confirme les dates, donne le prix total et convient avec vous de l'heure d'arrivée."
    },
    sections: {
      residence: {
        title: "La résidence",
        body: "Sept appartements meublés à louer à la nuit, du 1er au 3e étage : un studio, cinq F2 dont un avec jacuzzi et sauna, et un F3 avec terrasse privative. Il n'y a pas d'ascenseur.",
        link: "Voir les appartements"
      },
      place: {
        title: "Où nous sommes",
        body: "À Filfila, à 600 m de la plage Larbi Ben M'hidi (côté Jeanne d'Arc). Rusica Park est à 600 m et le centre de Skikda à 20 km. Les 200 à 300 derniers mètres de route ne sont pas goudronnés.",
        link: "Voir les plages"
      },
      guides: {
        title: "Comment nos guides sont faits",
        body: "Nos guides sur Skikda et Filfila s'appuient sur ce que nous savons de la résidence et sur des sources publiques. Une personne de la résidence relit chaque guide avant sa mise en ligne. Nous retirons ce qui ne se confirme pas.",
        link: "Lire les guides"
      },
      corrections: {
        title: "Une erreur dans un guide ?",
        body: "Dites-le-nous par WhatsApp, Telegram ou téléphone. Nous vérifions et nous corrigeons le texte.",
        link: "Nous contacter"
      }
    }
  },
  blog: {
    title: "Blog Résidence Oasis",
    subtitle: "Guides pratiques pour réussir votre séjour à Skikda",
    empty: "Les premiers articles arrivent bientôt."
  },
  apartmentNumber: {
    label: "Appartement N°{id}",
    number: "N°{id}"
  },
  hero: {
    features: {
      freeParking: "Parking gratuit",
      callDirect: "Appeler",
    },
  },
  footer: {
    description: "Sept appartements meublés à Filfila, à 600 m de la plage.",
    quickLinks: "Liens Rapides",
    usefulLinks: "Liens Utiles",
    contact: "Contact",
    allRights: "Tous droits réservés."
  },
  notFound: {
    title: "Page Non Trouvée",
    description: "Nous n'avons pas pu trouver la page que vous cherchiez.",
    returnHome: "Retour à l'Accueil"
  },
  home: {
    amenities: {
      features: {
        beachfront: {
          title: "La plage à pied",
          description: "La plage Larbi Ben M'hidi (côté Jeanne d'Arc) est à 600 m, environ 10 minutes à pied."
        },
        pools: {
          title: "Un parc aquatique à côté",
          description: "La résidence n'a pas de piscine. Rusica Park et son parc aquatique sont à 600 m à pied ; l'entrée n'est pas comprise."
        },
        restaurant: {
          title: "Cuisiner ou sortir",
          description: "La résidence n'a pas de restaurant. Chaque appartement a sa cuisine, et il y a des restaurants dans les environs."
        },
        wifi: {
          title: "Wi-Fi Très Haut Débit",
          description: "Restez connecté avec internet haut débit gratuit (240 Mbps). Que ce soit pour le télétravail, le streaming ou les appels vidéo."
        },
        kitchen: {
          title: "Cuisine entièrement équipée",
          description: "Cuisine alliant praticité et confort avec machine à laver, réfrigérateur/congélateur, four, plaque de cuisson gaz, hotte et vaisselle."
        },
        ac: {
          title: "Climatisation & Chauffage",
          description: "La climatisation est réversible : elle rafraîchit l'été et chauffe l'hiver."
        }
      }
    }
  },
  apartments: {
    title: "Appartements à louer à Filfila, Skikda",
    seasonalPricing: "Tarifs Saisonniers",
    weeklyDiscount: "−10 % dès 7 nuits",
    seasons: {
      base: "Reste de l'année",
      juneEarly: "1er – 14 juin",
      juneLate: "15 – 30 juin",
      summer: "Juillet – Août",
      septEarly: "1er – 14 septembre",
      septLate: "15 – 30 septembre",
    },
    featuresAndAmenities: "Caractéristiques et commodités",
    filters: {
      guests: "Invités",
      size: "Taille",
      floor: "Étage",
      allFloors: "Tous les étages",
      priceRange: "Gamme de Prix",
      of: "de",
      accommodations: "hébergements",
      resetFilters: "Réinitialiser les Filtres",
      showFilters: "Afficher les Filtres",
      hideFilters: "Masquer les Filtres",
      noMatch: "Aucun appartement ne correspond à vos filtres",
      adjustFilters: "Essayez d'ajuster vos critères de filtre pour voir plus d'options.",
      features: "caractéristiques",
      more: "plus",
      minCapacity: "Capacité minimum",
      allCapacities: "Toute capacité"
    },
    commonFeaturesTitle: "Tous nos logements contiennent",
    availability: "Disponibilités",
    unavailable: "Indisponible",
    loadingCalendar: "Chargement du calendrier",
    showCalendar: "Afficher les disponibilités",
    calendarLoadError: "Contactez-nous pour connaître les disponibilités.",
    calendar: {
      retry: "Réessayer",
    },
    bookOnAirbnb: "Réserver sur Airbnb",
    perPerson: "par personne",
    bookingSteps: {
      title: "Réservez en 4 étapes",
      step1Title: "WhatsApp",
      step1Desc: "Vous nous écrivez avec vos dates et le nombre de personnes",
      step2Title: "Confirmation",
      step2Desc: "Nous bloquons le logement pendant 24h et vous envoyons la fiche d'arrivée avec le RIB CCP",
      step3Title: "Avance par virement CCP",
      step3Desc: "Le paiement d'une nuit par virement CCP dans les 24h valide la réservation. Passé ce délai, les dates sont rouvertes.",
      step4Title: "Solde à l'arrivée",
      step4Desc: "Le reste se règle à l'arrivée, en DA ou en €",
    },
    faq: {
      title: "Questions fréquentes",
      q1: "Faut-il verser une avance ?",
      a1: "Oui, une avance d'une nuit par virement CCP est demandée pour valider votre réservation. Le logement est bloqué 24h le temps du virement ; passé ce délai, les dates sont rouvertes. Le solde se paie à l'arrivée en DA ou en €. Aucune caution, aucun frais caché.",
      q2: "Y a-t-il une caution à bloquer ?",
      a2: "Aucune caution. Aucun blocage de carte. Vous payez ce qui est convenu, c'est tout.",
      q3: "Quelle est la distance à la plage ?",
      a3: "La plage Larbi Ben M'hidi (côté Jeanne d'Arc) est à 600 m, environ 10 minutes à pied.",
      q4: "Le Wi-Fi est-il rapide ?",
      a4: "Oui, fibre 240 Mbps avec un modem dédié par étage pour une meilleure répartition du signal et un débit stable dans tous les appartements. Idéal pour Zoom, streaming et télétravail.",
      q5: "Acceptez-vous les familles avec enfants ?",
      a5: "Bien sûr. Familles, mamans seules avec enfants, grands-parents avec petits-enfants, tous bienvenus. La résidence est conçue pour les séjours familiaux.",
      q6: "Peut-on venir avec plus de personnes que la capacité indiquée ?",
      a6: "La capacité affichée est celle recommandée pour un confort optimal. Vous pouvez ajouter jusqu'à 2 personnes supplémentaires par appartement, moyennant un supplément de 1 000 DA ou 5 € par personne et par nuit.",
    },
    capacityPolicy: {
      note: "Capacité recommandée · +2 personnes acceptées moyennant 1 000 DA / 5 € par personne et par nuit.",
      tooltip: "+2 personnes possibles · 1 000 DA / 5 € par personne et par nuit",
    },
  },
  gallery: {
    title: "Galerie Photo",
    subtitle: "Les sept appartements en photos, et la plage à 600 m",
    place: "Filfila, Skikda",
    filters: {
      all: "Tout",
      apartments: "Appartements",
      proximity: "À proximité",
      allApartments: "Tous les Appartements",
    },
    subjects: {
      living: "Séjour",
      dining: "Coin repas",
      kitchen: "Cuisine",
      bedroom: "Chambre",
      bathroom: "Salle de bain",
      toilet: "Toilettes",
      jacuzzi: "Jacuzzi",
      terrace: "Terrasse",
      television: "Télévision",
      coffeeMachine: "Machine à café",
      airConditioner: "Climatiseur",
      rusicaPark: "Rusica Park",
      marinaDor: "Marina d'Or, le parc aquatique",
      jeanneDarc: "Plage Jeanne d'Arc",
    },
  },
  contact: {
    title: "Contacter la Résidence Oasis",
    subtitle: "Écrivez-nous vos dates et le nombre de personnes.",
    address: "Adresse",
    phone: "Téléphone",
    stayHours: "Arrivée et départ",
    checkInTime: "Arrivée : Après 14h00",
    checkOutTime: "Départ : Avant 12h00 (midi)",
    faq: "Questions Fréquemment Posées",
    faqSubtitle: "Les réponses aux questions que les voyageurs posent le plus.",
    /** The first WhatsApp or Telegram message, with blanks for what a price needs. */
    message: {
      opening: "Salem alaykoum, bonjour.\nJe voudrais connaître le prix et la disponibilité à la Résidence Oasis.",
      apartment: "Appartement : {name}, N°{id}",
      article: "Article lu : {title}",
      arrival: "Arrivée :",
      departure: "Départ :",
      guests: "Nombre de personnes :",
    },
    questions: {
      checkInOut: {
        question: "Quelles sont vos heures d'arrivée et de départ ?",
        answer: "L'arrivée se fait à partir de 14h00, et le départ jusqu'à 12h00 (midi). Une arrivée anticipée ou un départ tardif peuvent être arrangés selon la disponibilité."
      },
      parking: {
        question: "Y a-t-il un parking disponible à l'établissement ?",
        answer: "Parking de rue gratuit, disponible juste en face de la résidence. Il s'agit d'un stationnement simple, sans gardien ni clôture."
      },
      road: {
        question: "La route jusqu'à la résidence est-elle goudronnée ?",
        answer: "Pas jusqu'au bout. Les 200 à 300 derniers mètres sont un chemin non goudronné, dans un quartier de maisons. Le parking gratuit se trouve juste en face de la résidence."
      },
      abroad: {
        question: "Comment payer l'avance depuis l'étranger, sans compte CCP ?",
        answer: "L'avance d'une nuit se paie par virement CCP. Si vous n'avez pas de compte CCP, écrivez-nous avant de réserver et nous vous dirons ce qui est possible. Chaque appartement est aussi sur Airbnb, où le paiement passe par la plateforme."
      },
      pets: {
        question: "Les animaux de compagnie sont-ils autorisés dans les appartements ?",
        answer: "Les animaux de compagnie ne sont pas autorisés dans les appartements. Cette mesure vise à garantir le confort et l'hygiène de tous nos résidents."
      },
      restaurant: {
        question: "Y a-t-il un restaurant disponible à l'établissement ?",
        answer: "La résidence n'a pas de restaurant. Chaque appartement a sa cuisine, et il y a des restaurants dans les environs."
      },
      capacity: {
        question: "Peut-on être plus de personnes que la capacité indiquée ?",
        answer: "La capacité affichée garantit le confort optimal de chaque appartement. Vous pouvez ajouter jusqu'à 2 personnes supplémentaires moyennant 1 000 DA ou 5 € par personne et par nuit. Cette option est à confirmer au moment de la réservation."
      },
      amenities: {
        question: "Quels services sont disponibles à l'établissement ?",
        answer: "La résidence propose uniquement l'hébergement. Rusica Park est à 600 m à pied et le Royal Tulip à 1 km. L'entrée de leurs plages privées et du parc aquatique est payante."
      }
    }
  },
  apartmentDescriptions: {
    "1": {
      name: "Studio Deluxe",
      description: "Un studio avec cuisine équipée et salle de bain privative."
    },
    "2": {
      name: "F2 Double Classique",
      description: "Une chambre séparée et une cuisine équipée pour une petite famille."
    },
    "3": {
      name: "F2 Jacuzzi & Sauna",
      description: "Un jacuzzi et un sauna rien qu’à vous, avec une cuisine équipée, un salon et une chambre séparée."
    },
    "4": {
      name: "F2 Double Classique",
      description: "Une chambre séparée et une cuisine équipée. Mêmes surface et prix que le N°5."
    },
    "5": {
      name: "F2 Double Classique",
      description: "Une chambre séparée et une cuisine équipée. Mêmes surface et prix que le N°4."
    },
    "6": {
      name: "F2 Deluxe Double",
      description: "Le plus grand des F2 classiques, avec cuisine équipée et salon."
    },
    "7": {
      name: "F3 Terrasse Privée",
      description: "Une terrasse privée pour se retrouver, une cuisine équipée et des toilettes séparées de la salle de bain."
    }
  },
  apartmentNames: {
    apartment1_name: "Studio Deluxe",
    apartment2_name: "F2 Double Classique",
    apartment3_name: "F2 Jacuzzi & Sauna",
    apartment4_name: "F2 Double Classique",
    apartment5_name: "F2 Double Classique",
    apartment6_name: "F2 Deluxe Double",
    apartment7_name: "F3 Terrasse Privée"
  },
  apartmentDescriptionsShort: {
    apartment1_description: "Studio N°1, au 1er étage, pour 3 personnes. Cuisine équipée, salle de bain privative, climatisation réversible, machine à laver et Wi-Fi fibre 240 Mbps.",
    apartment2_description: "F2 N°2, au 1er étage, pour 4 personnes. Chambre séparée, cuisine équipée, climatisation réversible, machine à laver et Wi-Fi fibre 240 Mbps. Un seul étage à monter pour un F2 classique.",
    apartment3_description: "F2 N°3, au 1er étage, pour 4 personnes, avec un jacuzzi et un sauna réservés à l'appartement. Cuisine équipée, climatisation réversible, machine à laver et Wi-Fi fibre 240 Mbps.",
    apartment4_description: "F2 N°4, au 2e étage, pour 4 personnes. Chambre séparée, cuisine équipée, climatisation réversible, machine à laver et Wi-Fi fibre 240 Mbps. Le N°5, sur le même étage, a la même surface.",
    apartment5_description: "F2 N°5, au 2e étage, pour 4 personnes. Chambre séparée, cuisine équipée, climatisation réversible, machine à laver et Wi-Fi fibre 240 Mbps. Le N°4, sur le même étage, a la même surface.",
    apartment6_description: "F2 N°6, au 2e étage, pour 4 personnes. Avec 36 m², c'est le plus grand des F2 classiques. Chambre séparée, salon, cuisine équipée, climatisation réversible, machine à laver et Wi-Fi fibre 240 Mbps.",
    apartment7_description: "F3 N°7, au 3e étage, pour 8 personnes. Deux chambres, toilettes séparées de la salle de bain, terrasse privée, cuisine équipée avec lave-vaisselle et micro-ondes, volets électriques et Wi-Fi fibre 240 Mbps."
  },
  features: {
    "Wi-Fi": "Wi-Fi",
    "Kitchen": "Cuisine",
    "Bathroom": "Salle de bain",
    "Air Conditioning": "Climatisation",
    "Refrigerator": "Réfrigérateur",
    "Oven": "Four",
    "Stove": "Plaque de cuisson",
    "Freezer": "Congélateur",
    "Washing Machine": "Machine à laver",
    "Jacuzzi": "Jacuzzi",
    "Sauna": "Sauna",
    "TV": "Télévision",
    "Microwave": "Micro-ondes",
    "Terrace": "Terrasse",
    "Balcony": "Balcon",
    "Dishwasher": "Lave-vaisselle",
    "Electric Shutters": "Volets électriques",
    "Private Balcony": "Balcon privé"
  },
  legal: {
    label: "Informations légales",
    lastUpdated: "Dernière mise à jour",
    mentionsLegales: {
      title: "Mentions légales",
      subtitle: "Informations relatives à l'éditeur et à l'hébergeur du site.",
      lastUpdated: "24 décembre 2026",
      sections: [
        {
          heading: "Éditeur du site",
          body: "Résidence Oasis — résidence professionnelle de location courte durée.\nAdresse : Villa N°17, Route Bouzaaroura, Filfila, Skikda 21000, Algérie.\nContact : WhatsApp +213 5 61 47 29 90 — Telegram @residence_oasis.\nDirecteur de la publication : propriétaire de la Résidence Oasis."
        },
        {
          heading: "Hébergement",
          body: "Le site residence-oasis.com est hébergé par GitHub Pages (GitHub, Inc., 88 Colin P Kelly Jr St, San Francisco, CA 94107, USA), avec DNS et statistiques de visite fournis par Cloudflare, Inc. (101 Townsend St, San Francisco, CA 94107, USA)."
        },
        {
          heading: "Propriété intellectuelle",
          body: "L'ensemble des contenus du site (textes, photographies, logos, design) est la propriété exclusive de la Résidence Oasis ou de ses partenaires. Toute reproduction, représentation ou diffusion sans autorisation écrite préalable est interdite. Cette règle ne s'applique pas aux photos de lieux listées sous « Crédits photo », publiées par leurs auteurs sous licence libre. Les marques tierces citées (Rusica Park, Royal Tulip, Airbnb, WhatsApp, Telegram) restent la propriété de leurs détenteurs respectifs."
        },
        {
          heading: "Limitation de responsabilité",
          body: "La Résidence Oasis s'efforce d'assurer l'exactitude des informations diffusées (tarifs, équipements, disponibilités). Néanmoins, ces informations peuvent évoluer ; seule la confirmation par WhatsApp ou Telegram fait foi pour une réservation. La résidence ne peut être tenue responsable d'une indisponibilité temporaire du site ou d'un usage non conforme par un tiers."
        },
        {
          heading: "Contact",
          body: "Pour toute demande relative aux mentions légales, contactez-nous via WhatsApp +213 5 61 47 29 90."
        }
      ]
    },
    confidentialite: {
      title: "Politique de confidentialité",
      subtitle: "Données collectées, finalités, conservation et droits.",
      lastUpdated: "25 décembre 2026",
      sections: [
        {
          heading: "Données collectées",
          body: "Le site residence-oasis.com ne dispose pas de formulaire de réservation en ligne ni de cookies analytiques. Les seules données personnelles traitées sont celles que vous nous transmettez volontairement par WhatsApp, Telegram ou téléphone : nom, numéro de téléphone, dates et nombre de personnes pour le séjour."
        },
        {
          heading: "Finalité du traitement",
          body: "Vos données servent uniquement à confirmer votre réservation, organiser votre arrivée, et vous adresser un reçu d'acompte CCP. Aucune donnée n'est utilisée à des fins marketing ni revendue."
        },
        {
          heading: "Cookies et traceurs",
          body: "Le site ne pose aucun cookie publicitaire et n'utilise ni Google Analytics, ni Meta Pixel. La fréquentation est mesurée avec Cloudflare Web Analytics : un petit script de Cloudflare compte les pages vues et mesure leur vitesse d'affichage. Selon Cloudflare, il n'utilise ni cookie ni localStorage, et ne cherche pas à reconnaître les visiteurs par leur adresse IP ou leur navigateur. La langue que vous choisissez est conservée dans le localStorage de votre navigateur. La carte de la page Contact et les avis affichés sur l'accueil viennent de Google : quand ils se chargent, votre navigateur contacte Google, qui reçoit votre adresse IP et peut déposer ses propres cookies. Le calendrier de disponibilités est lu sur notre propre serveur, hébergé en France par OVHcloud, qui reçoit votre adresse IP pour vous répondre et ne l'enregistre pas."
        },
        {
          heading: "Assistants IA",
          body: "Un assistant IA peut s'inscrire de façon anonyme pour enregistrer une estimation de séjour. Nous conservons alors un identifiant aléatoire, le nombre d'utilisations, les dates, le nombre de personnes, l'appartement et la réponse donnée, sans nom, numéro de téléphone ni adresse IP. Ces données servent uniquement à retrouver l'estimation et à limiter les abus. Elles sont stockées par Cloudflare dans l'Union européenne et supprimées au plus tard 30 jours après l'inscription, ou plus tôt si l'assistant y met fin. Les sauvegardes de l'hébergeur peuvent les contenir 7 jours de plus. Une simple visite du site ne crée aucune inscription."
        },
        {
          heading: "Durée de conservation",
          body: "Les échanges WhatsApp/Telegram liés à une réservation sont conservés pendant la durée légale comptable (10 ans pour les justificatifs de paiement CCP), puis supprimés."
        },
        {
          heading: "Vos droits",
          body: "Conformément à la loi algérienne 18-07 et au RGPD européen, vous disposez d'un droit d'accès, de rectification et de suppression de vos données. Pour exercer ce droit, contactez-nous par WhatsApp +213 5 61 47 29 90."
        }
      ]
    },
    conditions: {
      title: "Conditions générales de vente",
      subtitle: "Réservation, paiement, annulation et règles de séjour.",
      lastUpdated: "22 décembre 2026",
      sections: [
        {
          heading: "Réservation",
          body: "La réservation s'effectue par WhatsApp (+213 5 61 47 29 90), Telegram (@residence_oasis) ou téléphone. Le propriétaire confirme les disponibilités dans sa réponse. Aucune réservation n'est ferme tant que l'acompte n'a pas été reçu."
        },
        {
          heading: "Acompte et paiement",
          body: "Un acompte équivalent à une nuit est demandé par virement CCP dans les 24 h pour valider la réservation. Le solde se règle à l'arrivée, en dinars algériens (DA) ou en euros (€). Aucune caution, aucun frais caché."
        },
        {
          heading: "Annulation",
          body: "Annulation gratuite jusqu'à 7 jours avant l'arrivée : l'acompte est remboursé intégralement. Entre 7 jours et 48 h avant l'arrivée : l'acompte est conservé. Moins de 48 h ou absence sans prévenir : la première nuit est due."
        },
        {
          heading: "Check-in et check-out",
          body: "Arrivée à partir de 14h00. Départ jusqu'à 12h00. Une arrivée anticipée ou un départ tardif peuvent être organisés selon la disponibilité. Une pièce d'identité valide est demandée pour chaque adulte."
        },
        {
          heading: "Capacité et personnes supplémentaires",
          body: "La capacité affichée est la capacité recommandée. Vous pouvez ajouter jusqu'à 2 personnes par appartement moyennant 1 000 DA ou 5 € par personne et par nuit, à confirmer à la réservation."
        },
        {
          heading: "Règles de séjour",
          body: "La résidence applique un règlement intérieur consultable sur la page Règlement (horaires, tabac, animaux, calme nocturne, événements). Le non-respect du règlement peut entraîner la résiliation du séjour sans remboursement."
        }
      ]
    }
  },
  floors: {
    "1": "1er étage",
    "2": "2e étage",
    "3": "3e étage"
  },
  apartmentTypes: {
    "Studio": "Studio",
    "F2": "F2",
    "F3": "F3"
  },
  labels: {
    type: "Type"
  }
};
