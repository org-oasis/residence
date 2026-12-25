import { OPENED_IN, PRICE_EUR_MIN } from "../data/appData";
import { landingEn } from "./landing.en";
import { kitEn } from "./kit.en";
import { beachesEn } from "./beaches.en";

export const en = {
  landing: landingEn,
  kit: kitEn,
  beaches: beachesEn,
  seo: {
    home: {
      title: "Skikda apartments to rent near the beach | Résidence Oasis",
      description: `Studio, F2 with jacuzzi or F3 with terrace in Filfila, Skikda, 600 m from the beach. Fibre Wi-Fi, AC, parking. From €${PRICE_EUR_MIN} a night off season.`
    },
    apartments: {
      title: "Apartments to rent in Skikda: studio, F2, F3 | Résidence Oasis",
      description: `Seven apartments to rent by the night in Filfila, Skikda, 600 m from the beach: studio, F2, F2 with jacuzzi, F3 with terrace. From €${PRICE_EUR_MIN} off season.`
    },
    gallery: {
      title: "Residence and Apartment Photo Gallery | Résidence Oasis",
      description: "Résidence Oasis in pictures: the seven furnished apartments, the terrace, the jacuzzi and the beaches of Filfila, near Skikda."
    },
    contact: {
      title: "Contact, Directions and FAQ | Résidence Oasis Skikda",
      description: "Phone, WhatsApp, Telegram, address and map in Filfila, Skikda. Arrival and departure times, parking, restaurants, extra guests."
    },
    notFound: {
      title: "Page not found | Résidence Oasis",
      description: "The page you requested does not exist. Return to the home page to explore our accommodations."
    },
    attractions: {
      title: "Beaches and attractions in Skikda, Filfila | Résidence Oasis",
      description: "13 beaches, from Jeanne d’Arc 600 m away to Cap de Fer, Rusica Park, Marina d’Or, Stora harbour, the Roman theatre: distances and photos."
    },
    restaurants: {
      title: "Restaurants in Skikda, Stora and Filfila | Résidence Oasis",
      description: "40 places to eat in Skikda, Stora and Filfila: fish, grills, pizzas, Algerian cooking. Specialities, Google rating and phone of each restaurant."
    },
    reglement: {
      title: "House Rules | Résidence Oasis Skikda",
      description: "House rules at Résidence Oasis: check-in times, smoking, pets, quiet hours, events, required documents and shared-space conduct."
    },
    about: {
      title: "About us | Résidence Oasis Skikda",
      description: `Who runs Résidence Oasis in Filfila, near Skikda: seven furnished apartments, open since ${OPENED_IN}, and how our local guides are checked.`
    },
    blog: {
      name: "Skikda travel blog: guides, beaches and tips",
      title: "Skikda travel blog: guides, beaches and tips | Résidence Oasis",
      description: "Practical advice for planning your stay in Skikda: where to stay, what to do, beaches, transport, food and local tips."
    },
    blogArticleSuffix: "| Résidence Oasis Blog",
    brandSuffix: "| Résidence Oasis",
    apartmentMeta: "{label} · {name}, by the night in Filfila, Skikda: sleeps {guests}, {size} m², {floor}, beach 600 m away. From {price} off season.",
    /** Search titles by kind of apartment: the words people type, then what tells it apart. */
    apartmentTitles: {
      studio: "Studio to rent in Skikda, sleeps {guests} (N°{id})",
      f2: "F2 to rent in Skikda, {floor}, {size} m² (N°{id})",
      f2jacuzzi: "F2 with jacuzzi and sauna in Skikda, sleeps {guests}",
      f3: "F3 with terrace in Skikda, sleeps {guests}",
    },
    legal: {
      mentionsLegales: {
        title: "Legal Notice | Résidence Oasis Skikda",
        description: "Legal notice for Résidence Oasis: site publisher, hosting, intellectual property and contact details."
      },
      confidentialite: {
        title: "Privacy Policy | Résidence Oasis Skikda",
        description: "How Résidence Oasis collects, uses and protects your personal data when you book via WhatsApp or Telegram."
      },
      conditions: {
        title: "Terms and Conditions | Résidence Oasis Skikda",
        description: "Booking terms, CCP deposit, cancellation, check-in/check-out and stay rules at Résidence Oasis in Filfila, Skikda."
      }
    }
  },
  a11y: {
    skipToContent: "Skip to main content",
    close: "Close",
  },
  nav: {
    home: "Home",
    apartments: "Apartments",
    gallery: "Gallery",
    contact: "Contact",
    attractions: "Attractions",
    restaurants: "Restaurants",
    blog: "Blog",
    reglement: "Rules",
    about: "About us"
  },
  reglement: {
    title: "House Rules",
    subtitle: "Living guidelines for a pleasant stay at Résidence Oasis",
    intro: "These house rules apply to all travellers staying in Résidence Oasis apartments. They aim to guarantee comfort, safety and quietness for everyone. Reading and acceptance are implicit at the time of booking.",
    acknowledgement: "Failure to respect these rules may lead to immediate eviction without refund. In case of doubt or specific request, contact us via WhatsApp, Telegram or phone.",
    sections: {
      checkInOut: {
        title: "Check-in and check-out times",
        body: "Check-in is from 2:00 PM. Check-out must be completed by 12:00 PM (noon). Early check-in or late check-out may be arranged subject to availability, with at least 24 hours' notice."
      },
      smoking: {
        title: "No smoking indoors",
        body: "Smoking is strictly forbidden inside the apartments (cigarettes, shisha, e-cigarettes). Only terraces are allowed, provided neighbours are respected and butts are discarded in the ashtrays provided."
      },
      pets: {
        title: "Pets",
        body: "Pets are not admitted in the apartments or in the common areas of the residence. This measure protects hygiene and the comfort of all travellers, particularly those with allergies."
      },
      noise: {
        title: "Quiet hours and tranquillity",
        body: "Quiet must be respected between 10:00 PM and 7:00 AM. Sound levels (music, television, conversations) must remain moderate at all hours to preserve the rest of other residents."
      },
      events: {
        title: "Events and parties",
        body: "Parties, evening events and gatherings are not allowed. A family reception (wedding, engagement, aqiqa, birthday) is possible only with the owner's prior agreement, to be requested before booking. The number of occupants must never exceed the capacity declared at booking."
      },
      documents: {
        title: "Family record book for couples",
        body: "For couples, presenting the family record book or a marriage certificate is mandatory and non-negotiable, in accordance with current Algerian regulations. The document must be valid and legible."
      },
      damages: {
        title: "Care of the apartment and reporting",
        body: "No deposit is requested. In return, we count on every traveller to treat the apartment and its equipment with care. If something does not work or breaks during the stay, report it immediately via WhatsApp or phone."
      },
      neighbourhood: {
        title: "Respect for neighbours and common areas",
        body: "Corridors, stairs, parking and outdoor spaces are shared with mutual respect. No nuisance, no personal items left outside, and no commercial activity is tolerated in the common areas."
      }
    }
  },
  about: {
    title: "About Résidence Oasis",
    subtitle: `Seven furnished apartments in Filfila, open to guests since ${OPENED_IN}.`,
    logoAlt: "Résidence Oasis logo",
    host: {
      name: "Sid-Ali",
      role: "Co-owner of Résidence Oasis",
      text: "To book or ask a question, you speak directly with an owner on WhatsApp, Telegram or by phone. They confirm the dates, give you the total price and agree the arrival time with you."
    },
    sections: {
      residence: {
        title: "The residence",
        body: "Seven furnished apartments to rent by the night, on floors 1 to 3: a studio, five F2, one of them with a jacuzzi and sauna, and an F3 with a private terrace. There is no lift.",
        link: "See the apartments"
      },
      place: {
        title: "Where we are",
        body: "In Filfila, 600 m from Larbi Ben M'hidi beach (Jeanne d'Arc side). Rusica Park is 600 m away and the centre of Skikda 20 km away. The last 200 to 300 metres of the road are not paved.",
        link: "See the beaches"
      },
      guides: {
        title: "How our guides are made",
        body: "Our guides to Skikda and Filfila rely on what we know about the residence and on public sources. Someone from the residence reads each guide before it goes online. We remove anything that cannot be confirmed.",
        link: "Read the guides"
      },
      corrections: {
        title: "Found a mistake in a guide?",
        body: "Tell us on WhatsApp, Telegram or by phone. We check it and correct the text.",
        link: "Contact us"
      }
    }
  },
  blog: {
    title: "Résidence Oasis Blog",
    subtitle: "Practical guides for your stay in Skikda",
    empty: "First articles coming soon."
  },
  apartmentNumber: {
    label: "Apartment N°{id}",
    number: "N°{id}"
  },
  hero: {
    features: {
      freeParking: "Free parking",
      callDirect: "Call",
    },
  },
  footer: {
    description: "Seven furnished apartments in Filfila, 600 m from the beach.",
    quickLinks: "Quick Links",
    usefulLinks: "Useful Links",
    contact: "Contact",
    allRights: "All rights reserved."
  },
  notFound: {
    title: "Page Not Found",
    description: "We couldn't find the page you were looking for.",
    returnHome: "Return Home"
  },
  home: {
    amenities: {
      features: {
        beachfront: {
          title: "The beach on foot",
          description: "Larbi Ben M'hidi beach (Jeanne d'Arc side) is 600 m away, about 10 minutes on foot."
        },
        pools: {
          title: "A water park next door",
          description: "The residence has no pool. Rusica Park and its water park are 600 m away on foot; entry is not included."
        },
        restaurant: {
          title: "Cook or go out",
          description: "The residence has no restaurant. Each apartment has its own kitchen, and there are restaurants in the area."
        },
        wifi: {
          title: "Very High-Speed Wi-Fi",
          description: "Stay connected with free high-speed internet (240 Mbps). Whether for remote work, streaming or video calls."
        },
        kitchen: {
          title: "Fully Equipped Kitchen",
          description: "Kitchen combining practicality and comfort with washing machine, refrigerator/freezer, oven, gas cooktop, range hood, and dishware."
        },
        ac: {
          title: "Air Conditioning & Heating",
          description: "The air conditioning is reversible: it cools in summer and heats in winter."
        }
      }
    }
  },
  apartments: {
    title: "Apartments to rent in Filfila, Skikda",
    seasonalPricing: "Seasonal Pricing",
    weeklyDiscount: "−10% from 7 nights",
    seasons: {
      base: "Rest of the year",
      juneEarly: "June 1 – 14",
      juneLate: "June 15 – 30",
      summer: "July – August",
      septEarly: "September 1 – 14",
      septLate: "September 15 – 30",
    },
    featuresAndAmenities: "Features & Amenities",
    filters: {
      guests: "Guests",
      size: "Size",
      floor: "Floor",
      allFloors: "All floors",
      priceRange: "Price Range",
      of: "of",
      accommodations: "accommodations",
      resetFilters: "Reset Filters",
      showFilters: "Show Filters",
      hideFilters: "Hide Filters",
      noMatch: "No apartments match your filters",
      adjustFilters: "Try adjusting your filter criteria to see more options.",
      features: "features",
      more: "more",
      minCapacity: "Minimum capacity",
      allCapacities: "Any capacity"
    },
    commonFeaturesTitle: "Every apartment includes",
    availability: "Availability",
    unavailable: "Unavailable",
    loadingCalendar: "Loading Calendar",
    showCalendar: "Show availability",
    calendarLoadError: "Contact us to check availability.",
    calendar: {
      retry: "Retry",
    },
    bookOnAirbnb: "Book on Airbnb",
    perPerson: "per person",
    bookingSteps: {
      title: "Book in 4 steps",
      step1Title: "WhatsApp",
      step1Desc: "You message us with dates and number of guests",
      step2Title: "Confirmation",
      step2Desc: "We hold the apartment for 24h and send the check-in details with the CCP bank info",
      step3Title: "CCP bank transfer",
      step3Desc: "Paying one night by CCP transfer within 24h confirms your booking. Past that, the dates are reopened.",
      step4Title: "Balance on arrival",
      step4Desc: "Remaining amount paid on arrival, in DZD or EUR",
    },
    faq: {
      title: "Frequently asked questions",
      q1: "Do I need to pay a deposit?",
      a1: "Yes, one night paid by CCP bank transfer is requested to confirm your booking. The apartment is held for 24h during the transfer; past that, the dates are reopened. The balance is paid on arrival in DZD or EUR. No security hold, no hidden fees.",
      q2: "Is there a security hold?",
      a2: "No security hold. No card blocking. You pay only what is agreed.",
      q3: "How far is the beach?",
      a3: "Larbi Ben M'hidi beach (Jeanne d'Arc side) is 600 m away, about 10 minutes on foot.",
      q4: "Is the Wi-Fi fast?",
      a4: "Yes, 240 Mbps fibre with a dedicated modem per floor for better signal distribution and stable speed in every apartment. Ideal for Zoom, streaming and remote work.",
      q5: "Do you accept families with children?",
      a5: "Of course. Families, single moms with children, grandparents with grandchildren, all welcome. The residence is designed for family stays.",
      q6: "Can I come with more guests than the listed capacity?",
      a6: "The listed capacity is the recommended one for optimal comfort. You may add up to 2 extra guests per apartment, at an additional 1,000 DA or €5 per person per night.",
    },
    capacityPolicy: {
      note: "Recommended capacity · Up to 2 extra guests accepted at 1,000 DA / €5 per person per night.",
      tooltip: "+2 extra guests allowed · 1,000 DA / €5 per person per night",
    },
  },
  gallery: {
    title: "Photo Gallery",
    subtitle: "The seven apartments in photos, and the beach 600 m away",
    place: "Filfila, Skikda",
    filters: {
      all: "All",
      apartments: "Apartments",
      proximity: "Nearby",
      allApartments: "All Apartments",
    },
    subjects: {
      living: "Living area",
      dining: "Dining area",
      kitchen: "Kitchen",
      bedroom: "Bedroom",
      bathroom: "Bathroom",
      toilet: "Toilet",
      jacuzzi: "Jacuzzi",
      terrace: "Terrace",
      television: "Television",
      coffeeMachine: "Coffee machine",
      airConditioner: "Air conditioner",
      rusicaPark: "Rusica Park",
      marinaDor: "Marina d'Or, the water park",
      jeanneDarc: "Jeanne d'Arc beach",
    },
  },
  contact: {
    title: "Contact Résidence Oasis",
    subtitle: "Send us your dates and the number of people.",
    address: "Address",
    phone: "Phone",
    stayHours: "Arrival and departure",
    checkInTime: "Check-in: After 2:00 PM",
    checkOutTime: "Check-out: Before 12:00 PM (noon)",
    faq: "Frequently Asked Questions",
    faqSubtitle: "Answers to the questions guests ask most.",
    /** The first WhatsApp or Telegram message, with blanks for what a price needs. */
    message: {
      opening: "Salem alaykoum, hello.\nI would like to know the price and availability at Résidence Oasis.",
      apartment: "Apartment: {name}, N°{id}",
      article: "Article read: {title}",
      arrival: "Arrival:",
      departure: "Departure:",
      guests: "Number of people:",
    },
    questions: {
      checkInOut: {
        question: "What are your check-in and check-out times?",
        answer: "Check-in is from 2:00 PM onwards, and check-out is until 12:00 PM (noon). Early check-in or late check-out may be arranged based on availability."
      },
      parking: {
        question: "Is parking available at the property?",
        answer: "Free street parking right in front of the residence. It is simple kerbside parking, no guard and no fence."
      },
      road: {
        question: "Is the road to the residence paved?",
        answer: "Not all the way. The last 200 to 300 metres are an unpaved track in a street of houses. The free parking is right in front of the residence."
      },
      abroad: {
        question: "How do I pay the deposit from abroad, without a CCP account?",
        answer: "The one-night deposit is paid by CCP transfer. If you have no CCP account, message us before you book and we will tell you what is possible. Every apartment is also on Airbnb, where the payment goes through the platform."
      },
      pets: {
        question: "Are pets allowed in the apartments?",
        answer: "Pets are not allowed in the apartments. This measure aims to ensure the comfort and hygiene of all our residents."
      },
      restaurant: {
        question: "Is there a restaurant available at the property?",
        answer: "The residence has no restaurant. Each apartment has its own kitchen, and there are restaurants in the area."
      },
      capacity: {
        question: "Can we be more guests than the listed capacity?",
        answer: "The listed capacity ensures optimal comfort for each apartment. You may add up to 2 extra guests at a fee of 1,000 DA or €5 per person per night. This option must be confirmed at booking."
      },
      amenities: {
        question: "What services are available at the property?",
        answer: "The residence offers accommodation only. Rusica Park is 600 m away on foot and the Royal Tulip 1 km away. Their private beaches and the water park charge an entrance fee."
      }
    }
  },
  apartmentDescriptions: {
    "1": {
      name: "Studio Deluxe",
      description: "A studio with an equipped kitchen and a private bathroom."
    },
    "2": {
      name: "F2 Double Classic",
      description: "A separate bedroom and an equipped kitchen for a small family."
    },
    "3": {
      name: "F2 Suite Jacuzzi & Sauna",
      description: "A private Jacuzzi and sauna, with an equipped kitchen, a living room and a separate bedroom."
    },
    "4": {
      name: "F2 Double Classic",
      description: "A separate bedroom and an equipped kitchen. Same size and price as N°5."
    },
    "5": {
      name: "F2 Double Classic",
      description: "A separate bedroom and an equipped kitchen. Same size and price as N°4."
    },
    "6": {
      name: "F2 Deluxe Double",
      description: "The largest of the classic F2s, with an equipped kitchen and a living room."
    },
    "7": {
      name: "F3 Private Terrace",
      description: "A private terrace for time together, an equipped kitchen, and a toilet separate from the bathroom."
    }
  },
  apartmentNames: {
    apartment1_name: "Studio Deluxe",
    apartment2_name: "F2 Double Classic",
    apartment3_name: "F2 Suite Jacuzzi & Sauna",
    apartment4_name: "F2 Double Classic",
    apartment5_name: "F2 Double Classic",
    apartment6_name: "F2 Deluxe Double",
    apartment7_name: "F3 Private Terrace"
  },
  apartmentDescriptionsShort: {
    apartment1_description: "Studio N°1, on the 1st floor, for 3 people. Equipped kitchen, private bathroom, reversible air conditioning, washing machine and 240 Mbps fibre Wi-Fi.",
    apartment2_description: "F2 N°2, on the 1st floor, for 4 people. Separate bedroom, equipped kitchen, reversible air conditioning, washing machine and 240 Mbps fibre Wi-Fi. A classic F2 with only one floor to climb.",
    apartment3_description: "F2 N°3, on the 1st floor, for 4 people, with a jacuzzi and a sauna reserved for the apartment. Equipped kitchen, reversible air conditioning, washing machine and 240 Mbps fibre Wi-Fi.",
    apartment4_description: "F2 N°4, on the 2nd floor, for 4 people. Separate bedroom, equipped kitchen, reversible air conditioning, washing machine and 240 Mbps fibre Wi-Fi. N°5, on the same floor, is the same size.",
    apartment5_description: "F2 N°5, on the 2nd floor, for 4 people. Separate bedroom, equipped kitchen, reversible air conditioning, washing machine and 240 Mbps fibre Wi-Fi. N°4, on the same floor, is the same size.",
    apartment6_description: "F2 N°6, on the 2nd floor, for 4 people. At 36 m², it is the largest of the classic F2s. Separate bedroom, living room, equipped kitchen, reversible air conditioning, washing machine and 240 Mbps fibre Wi-Fi.",
    apartment7_description: "F3 N°7, on the 3rd floor, for 8 people. Two bedrooms, a toilet separate from the bathroom, a private terrace, an equipped kitchen with dishwasher and microwave, electric shutters and 240 Mbps fibre Wi-Fi."
  },
  features: {
    "Wi-Fi": "Wi-Fi",
    "Kitchen": "Kitchen",
    "Bathroom": "Bathroom",
    "Air Conditioning": "Air Conditioning",
    "Refrigerator": "Refrigerator",
    "Oven": "Oven",
    "Stove": "Stove",
    "Freezer": "Freezer",
    "Washing Machine": "Washing Machine",
    "Jacuzzi": "Jacuzzi",
    "TV": "TV",
    "Microwave": "Microwave",
    "Terrace": "Terrace",
    "Balcony": "Balcony",
    "Dishwasher": "Dishwasher",
    "Sauna": "Sauna",
    "Electric Shutters": "Electric shutters",
    "Private Balcony": "Private balcony"
  },
  legal: {
    label: "Legal information",
    lastUpdated: "Last updated",
    mentionsLegales: {
      title: "Legal Notice",
      subtitle: "Information about the site's publisher and host.",
      lastUpdated: "December 24, 2026",
      sections: [
        {
          heading: "Publisher",
          body: "Résidence Oasis — short-term rental property.\nAddress: Villa No. 17, Route Bouzaaroura, Filfila, Skikda 21000, Algeria.\nContact: WhatsApp +213 5 61 47 29 90 — Telegram @residence_oasis.\nPublication director: owner of Résidence Oasis."
        },
        {
          heading: "Hosting",
          body: "The residence-oasis.com site is hosted by GitHub Pages (GitHub, Inc., 88 Colin P Kelly Jr St, San Francisco, CA 94107, USA), with DNS and visit statistics provided by Cloudflare, Inc. (101 Townsend St, San Francisco, CA 94107, USA)."
        },
        {
          heading: "Intellectual Property",
          body: "All site content (text, photos, logos, design) is the exclusive property of Résidence Oasis or its partners. Reproduction, representation or distribution without prior written authorization is prohibited. This rule does not apply to the photos of places listed under “Photo credits”, which their authors publish under a free licence. Third-party brands cited (Rusica Park, Royal Tulip, Airbnb, WhatsApp, Telegram) remain the property of their respective owners."
        },
        {
          heading: "Liability",
          body: "Résidence Oasis strives to ensure the accuracy of information published (rates, amenities, availability). However, this information may change; only confirmation via WhatsApp or Telegram is binding for a booking. The residence cannot be held responsible for temporary site unavailability or improper use by a third party."
        },
        {
          heading: "Contact",
          body: "For any inquiries about this legal notice, contact us via WhatsApp +213 5 61 47 29 90."
        }
      ]
    },
    confidentialite: {
      title: "Privacy Policy",
      subtitle: "Data collected, purposes, retention and your rights.",
      lastUpdated: "December 25, 2026",
      sections: [
        {
          heading: "Data Collected",
          body: "The residence-oasis.com site has no online booking form and no analytics cookies. The only personal data processed are those you voluntarily share via WhatsApp, Telegram or phone: name, phone number, dates and number of guests."
        },
        {
          heading: "Purpose",
          body: "Your data is used solely to confirm your booking, organize your arrival, and send you a CCP deposit receipt. No data is used for marketing or sold to third parties."
        },
        {
          heading: "Cookies and Trackers",
          body: "The site sets no advertising cookies and uses neither Google Analytics nor Meta Pixel. Visits are measured with Cloudflare Web Analytics: a small Cloudflare script counts page views and measures how fast pages load. According to Cloudflare, it uses no cookies or localStorage, and does not try to recognise visitors by their IP address or browser. The language you choose is kept in your browser's localStorage. The map on the Contact page and the reviews shown on the home page come from Google: when they load, your browser contacts Google, which receives your IP address and may set its own cookies. The availability calendar is read from our own server, hosted in France by OVHcloud, which receives your IP address to answer you and does not record it."
        },
        {
          heading: "AI Assistants",
          body: "An AI assistant can sign up anonymously to save the estimate of a stay. We then keep a random ID, the number of uses, the dates, the number of guests, the apartment and the answer given, without a name, phone number or IP address. This data is only used to find the estimate again and to limit abuse. Cloudflare stores it in the European Union. It is deleted at most 30 days after the sign-up, or earlier if the assistant ends it. The host's backups can hold it for 7 more days. Visiting the site does not create a sign-up."
        },
        {
          heading: "Retention Period",
          body: "WhatsApp/Telegram exchanges related to a booking are kept for the legal accounting period (10 years for CCP payment receipts), then deleted."
        },
        {
          heading: "Your Rights",
          body: "Under Algerian law 18-07 and the EU GDPR, you have the right to access, rectify and delete your data. To exercise this right, contact us via WhatsApp +213 5 61 47 29 90."
        }
      ]
    },
    conditions: {
      title: "Terms and Conditions",
      subtitle: "Booking, payment, cancellation and stay rules.",
      lastUpdated: "December 22, 2026",
      sections: [
        {
          heading: "Booking",
          body: "Bookings are made via WhatsApp (+213 5 61 47 29 90), Telegram (@residence_oasis) or phone. The owner confirms availability in the reply. No booking is firm until the deposit has been received."
        },
        {
          heading: "Deposit and Payment",
          body: "A deposit equivalent to one night is required by CCP transfer within 24 hours to confirm the booking. The balance is paid on arrival, in Algerian dinars (DZD) or euros (EUR). No security deposit, no hidden fees."
        },
        {
          heading: "Cancellation",
          body: "Free cancellation up to 7 days before arrival: deposit fully refunded. Between 7 days and 48 hours before arrival: deposit retained. Less than 48 hours or no-show: first night charged."
        },
        {
          heading: "Check-in and Check-out",
          body: "Arrival from 2:00 PM. Departure by 12:00 PM (noon). Early arrival or late departure may be arranged subject to availability. A valid ID is required for each adult."
        },
        {
          heading: "Capacity and Extra Guests",
          body: "The displayed capacity is the recommended capacity. You may add up to 2 extra people per apartment for 1,000 DZD or 5 EUR per person per night, to be confirmed at booking."
        },
        {
          heading: "Stay Rules",
          body: "The residence enforces internal rules detailed on the Rules page (hours, smoking, pets, quiet hours, events). Violations may lead to termination of the stay without refund."
        }
      ]
    }
  },
  floors: {
    "1": "1st floor",
    "2": "2nd floor",
    "3": "3rd floor"
  },
  apartmentTypes: {
    "Studio": "Studio",
    "F2": "F2",
    "F3": "F3"
  },
  labels: {
    type: "Type",
  }
};
