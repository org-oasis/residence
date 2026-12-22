import type { beachesPageFr } from "./beaches-page.fr";

export const beachesPageEn: typeof beachesPageFr = {
  title: "Beaches around Filfila",
  lead: "Four private beaches a few minutes away, eight wild beaches to the east and west. Every distance is by road from the residence.",
  chips: {
    private: "{n} private beaches",
    wild: "{n} wild beaches",
    range: "{min} to {max}",
  },
  toCoast: "See the coast",
  pause: "Pause the waves",
  play: "Play the waves",
  via: { east: "by road, east side", west: "by road, west side" },
  coast: {
    title: "The coast, from the residence",
    lead: "West as far as Oued El Hdjar, east as far as Cap de Fer. Choose a beach to find it further down.",
    label: "Beaches ordered by distance from the residence, west to east",
    home: "Oasis Residence",
    west: "West",
    east: "East",
    legendPrivate: "Private beach",
    legendWild: "Wild beach",
    note: "Distances by road, not to scale.",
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
  },
  kind: { private: "Private", wild: "Wild" },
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
