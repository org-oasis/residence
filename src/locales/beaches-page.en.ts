import type { beachesPageFr } from "./beaches-page.fr";

export const beachesPageEn: typeof beachesPageFr = {
  title: "Beaches and attractions around Filfila",
  lead: "Thirteen beaches, from the long Jeanne d’Arc beach to wild coves, and two resorts with a hotel, one with a water park. The nearest are a walk away, the rest a drive.",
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
      text: "Swimming is banned on some of these beaches. Oued Saboune, Oued Tanji and Oued El Hdjar were on the 2023 list of banned beaches, and that list changes every summer. Before you go, call the civil protection service on 14 or 1021.",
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
    pavedThenVeryWindingWalk: "Paved road, then 20 very winding minutes and a short walk",
    unknown: "Road conditions not known",
  },
  extras: {
    aquapark: "Water park",
    pool: "Swimming pool",
    wreck: "Wreck of a cargo ship",
    fourByFour: "4x4 advised",
    descent: "Way down to the sea",
  },
  resorts: {
    title: "Two resorts next door",
    lead: "A hotel, a water park, a private beach: a full day out, a few minutes from the residence.",
    kind: "Resort",
    items: {
      "rusica-park": { name: "Rusica Park", detail: "Hotel and water park" },
      "marina-dor": { name: "Marina d’Or", detail: "Royal Tulip hotel" },
    },
    features: { hotel: "Hotel", aquapark: "Water park", privateBeach: "Private beach" },
    toBeach: "See its private beach",
  },
  readGuide: "Read the guide",
  tips: {
    title: "Before you set off",
    items: [
      { title: "Roads full of bends", text: "Towards Oued Saboune, Sophia and Cap de Fer the road winds constantly. Leave early and take your time." },
      { title: "Cap de Fer by 4x4", text: "After the paved road, twenty very winding minutes and a short walk: a 4x4 is advised." },
      { title: "Essentials in the boot", text: "For the wild beaches, bring water, shade and a bag so you leave nothing behind." },
    ],
  },
  guides: {
    title: "Read before the beach",
    lead: "The finest beaches, Rusica Park, lifeguards and the hours without the crowds.",
  },
};
