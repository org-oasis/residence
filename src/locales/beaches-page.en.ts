import type { beachesPageFr } from "./beaches-page.fr";

export const beachesPageEn: typeof beachesPageFr = {
  title: "Beaches and attractions around Filfila",
  lead: "Thirteen beaches, from the long Jeanne d’Arc beach to wild coves, and two resorts with a hotel and a water park. And beyond the beaches, a Roman theatre, Stora harbour and lighthouses.",
  chips: {
    private: "{n} private beaches",
    wild: "{n} wild beaches",
    range: "{min} to {max}",
  },
  toCoast: "See the coast",
  via: {
    foot: { east: "on foot, east side", west: "on foot, west side" },
    road: { east: "by road, east side", west: "by road, west side" },
  },
  coast: {
    title: "The coast, from the residence",
    lead: "West as far as Oued El Hdjar, east as far as Cap de Fer, with Jeanne d’Arc beach, Rusica Park and Marina d’Or close by. Choose a place to find it further down.",
    label: "Beaches and resorts ordered by distance from the residence, west to east",
    home: "Résidence Oasis",
    west: "West",
    east: "East",
    legendPrivate: "Private beach",
    legendPublic: "Public beach",
    legendWild: "Wild beach",
    legendResort: "Resort",
    note: "On foot for the nearest, by road for the rest. Not to scale.",
  },
  nextDoor: {
    title: "First, the beach next door",
    text: "No car needed for the first swim: Jeanne d’Arc beach is 700 m from the door, a ten-minute walk.",
    stat: "700\u00a0m",
    statLabel: "on foot",
    link: "Read the Jeanne d’Arc beach guide",
  },
  private: {
    title: "Private beaches, paid entry",
    lead: "Concession beaches a few minutes from the residence. Entry is subject to a fee.",
  },
  wild: {
    title: "Wild beaches and hidden coves",
    lead: "Further out and wilder: some have to be earned. For each one, what the road is like from the residence.",
    east: "East, towards Cap de Fer",
    west: "West, towards Oued Bibi",
    swim: {
      text: "Swimming is banned on some of these beaches, and the list changes every summer. Oued Saboune and Oued Tanji were banned in 2023. Oued El Hdjar was authorised in 2025 and Cap de Fer in 2026. Do not swim at Sophia: the beach has no lifeguards, several people have drowned there and the wali closed it in summer 2022. Before you go, call the civil protection service on 14 or 1021.",
      link: "Authorised and banned beaches",
    },
  },
  kind: { private: "Private", public: "Public", wild: "Wild" },
  side: { east: "East side", west: "West side" },
  road: {
    fee: "Paid entry",
    paved: "Clean, paved road",
    pavedThenWinding: "Paved road, then 20 minutes of bends",
    veryWinding: "Very winding road",
    unknown: "Road conditions not known",
  },
  photoAlts: {
    "rusica-park": "Rusica Park from the air, with its buildings, its water park and the beach",
    "royal-tulip": "Pools and parasols of Marina d’Or from the air, next to the Royal Tulip hotel",
  },
  extras: {
    aquapark: "Water park",
    pool: "Swimming pool",
    wreck: "Wreck of a cargo ship",
    descent: "Way down to the sea",
  },
  resorts: {
    title: "Two resorts next door",
    lead: "Each has its hotel, its water park and its private beach, a few minutes’ walk from the residence. Ask which days the water parks open before you go.",
    kind: "Resort",
    items: {
      "rusica-park": { name: "Rusica Park", detail: "Hotel and water park", alt: "Slides and pools of the Rusica Park water park, hotel buildings and hills behind" },
      "marina-dor": { name: "Marina d’Or", detail: "Royal Tulip hotel and water park", alt: "Marina d’Or water park from the air, with its coloured slides and its pools" },
    },
    features: { hotel: "Hotel", aquapark: "Water park", privateBeach: "Private beach" },
    toBeach: "See its private beach",
  },
  sights: {
    title: "Beyond the beaches",
    lead: "A Roman theatre, a fishing harbour, an island with its lighthouse and a protected wetland: eight places around Skikda, with their distance from the residence where it is known.",
    kind: { heritage: "Heritage", town: "Town", harbour: "Harbour", walk: "Walk", island: "Island", nature: "Nature", lighthouse: "Lighthouse" },
    items: {
      "theatre-romain": { name: "Roman theatre of Rusicade", trip: "about 25 minutes by car", text: "Built on a hillside under the emperor Hadrian, in the 2nd century, it could seat 5,000 to 6,000 spectators. The public body in charge of the site (OGEBC) announced its reopening to visitors on 20 November 2026." },
      "centre-ville": { name: "Historic centre of Skikda", trip: "about 25 minutes by car", text: "The regional theatre and the railway station are listed as protected cultural property, one since 2016, the other since 2017. The Meriem Azza palace is on the inventory of the Ministry of Culture." },
      stora: { name: "Stora harbour and coast road", trip: "just under 30 minutes by car", text: "A fishing harbour and a coastal district west of the town, at the end of Skikda’s coast road, with beaches and restaurants serving fish." },
      "la-carriere": { name: "Stora – La Carrière path", trip: "", text: "A walk of about 30 minutes between Stora and La Carrière beach. In 2026 the forests were closed to the public from 1 May to the end of October because of fires: check before you go." },
      srigina: { name: "Srigina island and its lighthouse", trip: "", text: "An island off the coast of Skikda that you can only reach by boat. Its lighthouse dates from 1906 and its tower is 14.3 m tall." },
      guerbes: { name: "Guerbès forest and wetland", trip: "about 30 minutes by car", text: "Beside the forest, the Guerbès-Sanhadja complex: dunes, lakes and marshes on the Ramsar list since 2001. Rare ducks live there, among them the ferruginous duck and the white-headed duck." },
      "phare-cap-de-fer": { name: "Cap de Fer lighthouse", trip: "", text: "It stands above the beach of the same name, in El Marsa. Built in 1907, it has a 20.55 m tower and its light carries 22 nautical miles." },
      collo: { name: "Collo", trip: "1 h 35 min by car", text: "A coastal town west of Skikda, with its harbour, its beaches and the forests around it. Allow a full day." },
    },
  },
  eat: {
    title: "And where to eat?",
    text: "The first tables are 600 m away on foot, and the fishing harbour of Stora is 22 km away. We collected {n} places, with the kind of food and the phone number when the venue publishes it.",
    link: "See the restaurants",
  },
  readGuide: "Read the guide",
  tips: {
    title: "Before you set off",
    items: [
      { title: "Roads full of bends", text: "Towards Oued Saboune, Sophia and Cap de Fer the road winds constantly. Leave early and take your time." },
      { title: "A road to Cap de Fer", text: "In 2026 the municipality of El Marsa had the road to the beach built, with a civil protection post and a gendarmerie post." },
      { title: "Essentials in the boot", text: "For the wild beaches, bring water, shade and a bag so you leave nothing behind." },
    ],
  },
  guides: {
    title: "Read before the beach",
    lead: "The finest beaches, Rusica Park, lifeguards and the hours without the crowds.",
  },
};
