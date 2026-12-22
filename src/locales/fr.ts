import { PRICE_DZD_MIN, PRICE_EUR_MIN } from "../data/appData";
import { landingFr } from "./landing.fr";
import { kitFr } from "./kit.fr";
import { beachesFr } from "./beaches.fr";

export const fr = {
  landing: landingFr,
  kit: kitFr,
  beaches: beachesFr,
  seo: {
    home: {
      title: "Location appartement Filfila Skikda, 700 m de la mer | Résidence Oasis",
      description: `Studio, F2 avec jacuzzi ou F3 avec terrasse à Filfila, Skikda, à 10 min à pied de la plage. Fibre, clim, parking. Réservation WhatsApp, dès ${PRICE_DZD_MIN.toLocaleString("fr-FR")} DA la nuit.`
    },
    apartments: {
      title: "Appartements & studios meublés en bord de mer | Résidence Oasis",
      description: `Découvrez nos studios, F2 et F3 modernes à Skikda. Filtres par type, étage et prix. À partir de ${PRICE_EUR_MIN} € par nuit.`
    },
    gallery: {
      title: "Galerie photos de la résidence et des appartements | Résidence Oasis",
      description: "Explorez en images la Résidence Oasis : extérieurs, appartements meublés et plages à proximité de Skikda."
    },
    contact: {
      title: "Contact, accès et FAQ | Résidence Oasis Skikda",
      description: "Téléphone, WhatsApp, Telegram, adresse et plan d'accès. Réception 24h/24. FAQ check-in, parking, transferts."
    },
    notFound: {
      title: "Page introuvable | Résidence Oasis",
      description: "La page demandée n'existe pas. Retournez à l'accueil pour découvrir nos hébergements."
    },
    attractions: {
      title: "Plages et attractions autour de Filfila | Résidence Oasis",
      description: "Plage Jeanne d’Arc à 700 m à pied, Rusica Park et son parc aquatique, Marina d’Or et l’hôtel Royal Tulip, 12 autres plages privées et sauvages près de Filfila."
    },
    reglement: {
      title: "Règlement intérieur | Résidence Oasis Skikda",
      description: "Règlement intérieur de la Résidence Oasis : horaires, tabac, animaux, calme, événements, documents requis et règles de vie commune."
    },
    blog: {
      name: "Blog Skikda : guides, plages et bons plans",
      title: "Blog Skikda : guides, plages et bons plans | Résidence Oasis",
      description: "Conseils pratiques pour préparer votre séjour à Skikda : où loger, que faire, plages, transports, gastronomie et bons plans en bord de mer."
    },
    apartmentDetailSuffix: "| Résidence Oasis Skikda",
    blogArticleSuffix: "| Blog Résidence Oasis",
    brandSuffix: "| Résidence Oasis",
    apartmentMeta: "{label} · {name} à Filfila, Skikda : {guests} pers., {size} m², {floor}, 700 m de la plage. Dès {price} la nuit, réservation directe.",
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
    skipToContent: "Aller au contenu principal"
  },
  nav: {
    home: "Accueil",
    apartments: "Appartements",
    gallery: "Galerie",
    contact: "Contact",
    attractions: "Attractions",
    blog: "Blog",
    reglement: "Règlement"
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
        body: "Les fêtes, soirées et rassemblements ne sont pas autorisés. Le nombre d'occupants ne doit jamais dépasser la capacité indiquée à la réservation."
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
  blog: {
    title: "Blog Résidence Oasis",
    subtitle: "Guides pratiques pour réussir votre séjour à Skikda",
    empty: "Les premiers articles arrivent bientôt.",
    readingTime: "de lecture"
  },
  apartmentNumber: {
    prefix: "Appartement",
    numero: "N°",
    appartement: "Appartement",
    "1": "Appartement N°1",
    "2": "Appartement N°2",
    "3": "Appartement N°3",
    "4": "Appartement N°4",
    "5": "Appartement N°5",
    "6": "Appartement N°6",
    "7": "Appartement N°7"
  },
  hero: {
    subtitle: "VOTRE APPARTEMENT À FILFILA, SKIKDA",
    title: "À 700m de la mer",
    description: "Entre Rusica Park 4★ et Royal Tulip 5★, la moderne Résidence Oasis propose plusieurs appartements disponibles (Studio, F2, F3), située au quartier Jeanne d'Arc à Skikda : secteur résidentiel calme et sécurisé.",
    exploreGallery: "Regarder la Galerie",
    exploreApartments: "Explorer les Appartements",
    scrollDown: "Défiler Vers le Bas",
    imageAlt: "Vue de la côte méditerranéenne depuis la Résidence Oasis à Filfila, Skikda",
    trustLine: "Réservation rapide · Solde à l'arrivée · Aucune caution",
    welcomeImage1Alt: "Vue sur la mer depuis la résidence",
    welcomeImage2Alt: "Plage Jeanne D'Arc à proximité",
    welcomeImage3Alt: "Littoral algérien de Skikda",
    reviews: {
      basedOn: "Basé sur {count} avis",
      viewOnGoogle: "Voir sur Google",
    },
    features: {
      ownerAvailable: "Propriétaire disponible",
      beachByCar: "Plage à 2 min",
      wifiFibre: "Wi-Fi fibre optique",
      airConditioning: "Climatisation",
      freeParking: "Parking gratuit",
      whatsappDirect: "WhatsApp",
      callDirect: "Appeler",
    },
    trustItems: {
      fastBooking: "Réservation rapide",
      payOnArrival: "Solde à l'arrivée",
      noDeposit: "Aucune caution",
    },
  },
  footer: {
    description: "Appartements modernes équipés proches des plages, offrant le parfait mélange de confort et d'élégance pour des vacances de rêve.",
    quickLinks: "Liens Rapides",
    contact: "Contact",
    yourEmail: "Votre adresse e-mail",
    allRights: "Tous droits réservés."
  },
  testimonials: {
    title: "Ce Que Disent Nos Clients",
    description: "Découvrez pourquoi nos clients reviennent toujours à la Résidence Oasis pour leurs escapades en bord de mer.",
    testimonial1: {
      name: "Zakaria",
      location: "Saint-Priest, France",
      content: "Parfait tout l'appartement nickel, l'hôte très sympa merci"
    },
    testimonial2: {
      name: "Ranya",
      location: "Monaco, France",
      content: "Le logement était impeccable, très propre et conforme à la description ainsi qu'aux photos. On s'y sent tout de suite bien. L'hôtel est très agréable, bien situé et parfaitement entretenu. Merci pour ce super séjour !"
    }
  },
  notFound: {
    title: "Page Non Trouvée",
    description: "Nous n'avons pas pu trouver la page que vous cherchiez.",
    returnHome: "Retour à l'Accueil"
  },
  home: {
    welcome: {
      subtitle: "Bienvenue à la Résidence Oasis",
      title: "Hébergements modernes proches des plages de Skikda",
      description1: "Située sur la côte méditerranéenne de Filfila, à 20 km de Skikda et 100 km de Constantine, la Résidence Oasis regroupe des appartements modernes pour familles, couples et groupes d'amis. Climatisation neuve, parking de rue, plage à 700 mètres.",
      description2: "Studio, F2, F2 avec jacuzzi privatif ou F3 avec terrasse : nos sept logements accueillent de 2 à 8 personnes. Résidence récente au ménage soigné, propriétaire disponible et à l'écoute. Climatisation neuve, Wi-Fi fibre 240 Mbps, cuisine entièrement équipée, lave-vaisselle. Réservation directe par WhatsApp, acompte CCP d'une nuit, solde en DA ou € à l'arrivée.",
      learnMore: "En Savoir Plus"
    },
    featuredApartments: {
      subtitle: "Nos Hébergements",
      title: "★ Top Appartements ★",
      description: "Du studio cosy au F3 familial avec terrasse, découvrez les logements les plus demandés de Filfila. Réservation rapide par WhatsApp, acompte CCP d'une nuit, solde à l'arrivée.",
      viewAll: "Voir Tous les Appartements"
    },
    amenities: {
      subtitle: "Services de la Résidence",
      title: "Tout ce qui compte sur place",
      description: "Mer à 700 mètres, parking de rue, Wi-Fi fibre 240 Mbps : votre séjour à Filfila est équipé pour la famille comme pour le télétravail.",
      features: {
        beachfront: {
          title: "Emplacement proche de la Mer",
          description: "Accès rapide aux plages immaculées aux eaux cristallines à seulement une dizaine de minutes à pied ou bien 2 min en voiture"
        },
        pools: {
          title: "Parcs Aquatiques",
          description: "Détendez-vous près des piscines avec vue imprenable sur la mer des complexes touristiques proches (Rusica Park et Marina d'Or)"
        },
        restaurant: {
          title: "Restaurants en bord de plage",
          description: "Savourez une cuisine locale et internationale avec une vue imprenable sur la mer, ces établissements offrent les spécialités de la mer"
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
          description: "Climatisation moderne et efficace, garantissant fraîcheur durant les journées estivales et chaleur en période plus fraîche."
        }
      }
    }
  },
  apartments: {
    title: "Nos appartements",
    or: "ou",
    subtitle: "Découvrez notre sélection d'hébergements qui répondent à toutes les préférences",
    conditionsText: "Conditions d'utilisation",
    conditions: ["Interdiction de fumer à l'intérieur", "Animaux de compagnie interdits", "Pas d'événements ou de fêtes", "Pas de bruit entre 22h et 7h", "Respect du règlement intérieur", "Présentation du livret de famille (couples)"],
    pricing: "Prix",
    pricingPerNight: "Prix par nuit",
    seasonalPricing: "Tarifs Saisonniers",
    priceFrom: "À partir de",
    currentPeriod: "En ce moment",
    weeklyDiscount: "−10 % dès 7 nuits",
    seasons: {
      base: "Reste de l'année",
      juneEarly: "1er – 15 juin",
      juneLate: "15 – 30 juin",
      summer: "Juillet – Août",
      septEarly: "1er – 15 septembre",
      septLate: "15 – 30 septembre",
    },
    featuresAndAmenities: "Caractéristiques et commodités",
    filters: {
      guests: "Invités",
      size: "Taille",
      anyGuests: "Tout nombre d'invités",
      onePlus: "1+ invités",
      twoPlus: "2+ invités",
      threePlus: "3+ invités",
      fourPlus: "4+ invités",
      floor: "Étage",
      allFloors: "Tous les étages",
      priceRange: "Gamme de Prix",
      showing: "Affichage",
      of: "de",
      accommodations: "hébergements",
      resetFilters: "Réinitialiser les Filtres",
      showFilters: "Afficher les Filtres",
      hideFilters: "Masquer les Filtres",
      noMatch: "Aucun appartement ne correspond à vos filtres",
      adjustFilters: "Essayez d'ajuster vos critères de filtre pour voir plus d'options.",
      viewDetails: "Détails",
      features: "caractéristiques",
      more: "plus",
      allTypes: "Tous les types",
      minCapacity: "Capacité minimum",
      allCapacities: "Toute capacité"
    },
    commonFeaturesTitle: "Tous nos logements contiennent",
    availability: "Disponibilités",
    available: "Disponible",
    unavailable: "Indisponible",
    loadingCalendar: "Chargement du calendrier",
    showCalendar: "Afficher les disponibilités",
    calendarLoadError: "Contactez-nous pour connaître les disponibilités.",
    loadingData: "Chargement des disponibilité...",
    saving: "Enregistrement...",
    calendar: {
      manageCalendar: "Gérer le calendrier",
      email: "Adresse e-mail",
      sendCode: "Envoyer le code de connexion",
      code: "Code de connexion",
      signIn: "Se connecter",
      signOut: "Se déconnecter",
      codeSent: "Si cette adresse est autorisée, consultez vos e-mails pour obtenir un code de connexion.",
      signInFailed: "Connexion impossible. Vérifiez le code et réessayez.",
      signOutFailed: "Impossible de se déconnecter. Réessayez.",
      accessDenied: "Ce compte ne peut pas gérer le calendrier.",
      saveFailed: "Impossible d’enregistrer cette réservation. Actualisez les disponibilités et réessayez.",
      deleteFailed: "Impossible de supprimer cette réservation. Actualisez les disponibilités et réessayez.",
      retry: "Réessayer",
      useAnotherEmail: "Utiliser une autre adresse",
      addBooking: "Ajouter une réservation",
      editBooking: "Modifier la réservation",
      deleteBooking: "Supprimer",
      blockSelection: "Bloquer la sélection",
      clearSelection: "Annuler la sélection",
      noteLabel: "Note (visible admin uniquement)",
      notePlaceholder: "Nom du client, source, commentaire...",
      noteHelp: "Cette note n'est jamais affichée aux visiteurs du site.",
      deleteConfirm: "Supprimer définitivement cette réservation ?",
      save: "Enregistrer",
      cancel: "Annuler",
      existingBookings: "Réservations en cours",
      selectedCount: "{n} date(s) sélectionnée(s)",
    },
    bookOnAirbnb: "Réserver sur Airbnb",
    bookOnWhatsapp: "Réserver sur WhatsApp",
    bookNow: "Réserver maintenant",
    seeAlsoOnAirbnb: "Voir aussi sur Airbnb ↗",
    perPerson: "par personne",
    trust: {
      noDeposit: "Réservation directe",
      noSecurity: "Sans caution",
      payOnArrival: "Paiement à l'arrivée",
      fastResponse: "Réponse rapide",
      gatedResidence: "Climatisation",
      freeParking: "Parking",
      fastWifi: "Wi-Fi",
    },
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
      a3: "La plage Jeanne D'Arc est à environ 10 minutes à pied ou 2 minutes en voiture.",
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
      ariaLabel: "Politique de capacité",
    },
  },
  gallery: {
    title: "Galerie Photo",
    subtitle: "Explorez notre résidence proche de la mer à travers des images captivantes",
    filters: {
      all: "Tout",
      exterior: "Extérieur",
      apartments: "Appartements",
      proximity: "À proximité",
      allApartments: "Tous les Appartements",
    }
  },
  booking: {
    summary: {
      night: "nuit",
      nights: "nuits",
    }
  },
  contact: {
    title: "Nous Contacter",
    subtitle: "Nous sommes là pour rendre votre séjour inoubliable",
    address: "Adresse",
    phone: "Téléphone",
    email: "E-mail",
    receptionHours: "Heures de Réception",
    receptionDays: "Lundi - Dimanche",
    checkInTime: "Arrivée : Après 14h00",
    checkOutTime: "Départ : Avant 12h00 (midi)",
    sendMessage: "Envoyez-nous un Message",
    fullName: "Nom Complet",
    phoneNumber: "Numéro de Téléphone",
    subject: "Sujet",
    message: "Message",
    howCanWeHelp: "Comment pouvons-nous vous aider ?",
    send: "Envoyer le Message",
    messageSent: "Message Envoyé !",
    subjectHelp: "Sujet de votre demande",
    thankYou: "Merci de nous avoir contactés. Nous répondrons à votre message dès que possible.",
    faq: "Questions Fréquemment Posées",
    faqSubtitle: "Trouvez des réponses rapides aux questions couramment posées sur nos hébergements et services.",
    whatsapp: "WhatsApp",
    telegram: "Telegram",
    messagePrefix: "Salem alaykoum / Bonjour, je suis intéressé par l'appartement",
    questions: {
      checkInOut: {
        question: "Quelles sont vos heures d'arrivée et de départ ?",
        answer: "L'arrivée se fait à partir de 14h00, et le départ jusqu'à 12h00 (midi). Une arrivée anticipée ou un départ tardif peuvent être arrangés selon la disponibilité."
      },
      parking: {
        question: "Y a-t-il un parking disponible à l'établissement ?",
        answer: "Parking de rue gratuit, disponible juste en face de la résidence. Il s'agit d'un stationnement simple, sans gardien ni clôture. Aucun souci signalé ces dernières années."
      },
      pets: {
        question: "Les animaux de compagnie sont-ils autorisés dans les appartements ?",
        answer: "Les animaux de compagnie ne sont pas autorisés dans les appartements. Cette mesure vise à garantir le confort et l'hygiène de tous nos résidents."
      },
      restaurant: {
        question: "Y a-t-il un restaurant disponible à l'établissement ?",
        answer: "L'établissement ne dispose pas de restaurant, mais vous trouverez plusieurs restaurants et cafés dans les environs, accessibles en voiture en quelques minutes."
      },
      capacity: {
        question: "Peut-on être plus de personnes que la capacité indiquée ?",
        answer: "La capacité affichée garantit le confort optimal de chaque appartement. Vous pouvez ajouter jusqu'à 2 personnes supplémentaires moyennant 1 000 DA ou 5 € par personne et par nuit. Cette option est à confirmer au moment de la réservation."
      },
      amenities: {
        question: "Quels services sont disponibles à l'établissement ?",
        answer: "Notre établissement ne dispose pas de services autres que l'hébergement mais il bénéficie d'un emplacement privilégié à proximité de complexes touristiques réputés tels que Rusica Park et le Royal Tulip. Vous pouvez ainsi profiter d'infrastructures de qualité tout en résidant dans un cadre paisible et indépendant."
      }
    }
  },
  apartmentDescriptions: {
    "1": {
      name: "Studio Deluxe",
      description: "Studio élégant avec équipements modernes, cuisine équipée et salle de bain privative."
    },
    "2": {
      name: "F2 Double Classique",
      description: "Appartement spacieux idéal pour une petite famille, avec cuisine équipée."
    },
    "3": {
      name: "F2 Jacuzzi & Sauna",
      description: "Un jacuzzi et un sauna rien qu’à vous, avec une cuisine équipée et un salon pour les soirées à la résidence."
    },
    "4": {
      name: "F2 Double Classique",
      description: "Appartement deluxe, moderne et confortable, cuisine équipée."
    },
    "5": {
      name: "F2 Double Classique",
      description: "Appartement moderne et confortable avec équipements modernes et cuisine équipée."
    },
    "6": {
      name: "F2 Deluxe Double",
      description: "Appartement confortable, paisible et élégant, avec cuisine équipée et salon séjour."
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
    apartment1_description: "Studio meublé moderne au 1er étage, dans une résidence récente au ménage soigné. Climatisation neuve, Wi-Fi fibre 240 Mbps, cuisine équipée et salle de bain privative. Propriétaire disponible et à l'écoute pour un séjour bord de mer sans accroc.",
    apartment2_description: "F2 moderne au 1er étage dans une résidence récente, parfaitement propre. Chambre séparée, cuisine équipée, climatisation neuve et Wi-Fi fibre 240 Mbps. Propriétaire réactif par WhatsApp. Idéal pour un couple ou une petite famille en bord de mer.",
    apartment3_description: "F2 Suite avec jacuzzi privatif et sauna au 1er étage, dans une résidence récente et impeccable. Climatisation neuve, Wi-Fi fibre 240 Mbps, cuisine équipée. Séjour premium bord de mer avec un propriétaire disponible et à l'écoute.",
    apartment4_description: "F2 moderne au 2e étage dans une résidence récente, parfaitement propre. Chambre séparée, cuisine équipée, climatisation neuve et Wi-Fi fibre 240 Mbps. Propriétaire réactif par WhatsApp. Idéal pour un couple ou une petite famille en bord de mer.",
    apartment5_description: "F2 moderne au 2e étage dans une résidence récente, parfaitement propre. Chambre séparée, cuisine équipée, climatisation neuve et Wi-Fi fibre 240 Mbps. Propriétaire réactif par WhatsApp. Idéal pour un couple ou une petite famille en bord de mer.",
    apartment6_description: "F2 moderne au 2e étage dans une résidence récente, parfaitement propre. Chambre séparée, cuisine équipée, climatisation neuve et Wi-Fi fibre 240 Mbps. Propriétaire réactif par WhatsApp. Idéal pour un couple ou une petite famille en bord de mer.",
    apartment7_description: "F3 avec terrasse privative au 3e étage, dans une résidence récente au ménage soigné. 2 chambres, cuisine équipée, lave-vaisselle, volets électriques, Wi-Fi fibre 240 Mbps. Capacité 8 personnes, propriétaire sérieux et disponible par WhatsApp."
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
      lastUpdated: "10 mai 2026",
      sections: [
        {
          heading: "Éditeur du site",
          body: "Résidence Oasis — résidence professionnelle de location courte durée.\nAdresse : Villa N°17, Route Bouzaaroura, Filfila, Skikda 21000, Algérie.\nContact : WhatsApp +213 5 61 47 29 90 — Telegram @residence_oasis.\nDirecteur de la publication : propriétaire de la Résidence Oasis."
        },
        {
          heading: "Hébergement",
          body: "Le site residence-oasis.com est hébergé par GitHub Pages (GitHub, Inc., 88 Colin P Kelly Jr St, San Francisco, CA 94107, USA), avec proxy CDN assuré par Cloudflare, Inc. (101 Townsend St, San Francisco, CA 94107, USA)."
        },
        {
          heading: "Propriété intellectuelle",
          body: "L'ensemble des contenus du site (textes, photographies, logos, design) est la propriété exclusive de la Résidence Oasis ou de ses partenaires. Toute reproduction, représentation ou diffusion sans autorisation écrite préalable est interdite. Les marques tierces citées (Rusica Park, Royal Tulip, Airbnb, WhatsApp, Telegram) restent la propriété de leurs détenteurs respectifs."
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
      lastUpdated: "10 mai 2026",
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
          body: "Le site n'utilise aucun cookie tiers (pas de Google Analytics, Meta Pixel, ou outil de tracking). Le seul stockage local est la préférence de langue (français/anglais/arabe), conservée dans le localStorage du navigateur."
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
      lastUpdated: "10 mai 2026",
      sections: [
        {
          heading: "Réservation",
          body: "La réservation s'effectue par WhatsApp (+213 5 61 47 29 90), Telegram (@residence_oasis) ou téléphone. Les disponibilités sont confirmées sous 24 h. Aucune réservation n'est ferme tant que l'acompte n'a pas été reçu."
        },
        {
          heading: "Acompte et paiement",
          body: "Un acompte équivalent à une nuit est demandé par virement CCP dans les 24 h pour valider la réservation. Le solde se règle à l'arrivée, en dinars algériens (DA) ou en euros (€). Aucune caution, aucun frais caché."
        },
        {
          heading: "Annulation",
          body: "Annulation gratuite jusqu'à 7 jours avant l'arrivée : l'acompte est remboursé intégralement. Entre 7 et 48 h avant l'arrivée : l'acompte est conservé. Moins de 48 h ou no-show : la première nuit est due."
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
    "1": "Étage 1",
    "2": "Étage 2",
    "3": "Étage 3"
  },
  apartmentTypes: {
    "Studio": "Studio",
    "F2": "F2",
    "F3": "F3"
  },
  labels: {
    type: "Type",
    description: "Description"
  }
};
