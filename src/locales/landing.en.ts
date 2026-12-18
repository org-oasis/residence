/**
 * Home page copy (English). Every fact here comes from the owner's own data:
 * the 700 m and 10 minutes, 240 Mbps, the one-night CCP deposit, the 10 % from
 * 7 nights, 20 km to Skikda and 100 km to Constantine. Prices and the Google
 * rating are read from src/data at render time, never written here.
 */
export const landingEn = {
  hero: {
    titleLines: ["Apartments in Filfila,", "700 m from the sea"],
    lead: "Seven recent apartments near Skikda, from a studio to an F3 with a terrace. You book direct with the owner: one night's deposit, the rest on arrival.",
    book: "Book on WhatsApp",
    browse: "See the apartments",
    beachValue: "700 m",
    beachLabel: "to the beach, 10 minutes on foot",
    ratingLabel: "on Google",
    fromLabel: "a night, off season",
    imageAlt: "Sandy beach on the Filfila coast, waves breaking under green hills",
  },
  statement: [
    { text: "A recent residence," },
    { text: "the beach ten minutes on foot,", strong: true },
    { text: "240 Mbps fibre, new air conditioning," },
    { text: "and an owner who answers you in person," },
    { text: "on WhatsApp.", strong: true },
  ],
  board: {
    title: "From studio to F3, seven apartments",
    lead: "An equipped kitchen, air conditioning and fibre Wi-Fi in every one. Prices follow the season and drop 10 % from 7 nights.",
    label: "The seven apartments",
    guests: "{n} guests",
    size: "{n} m²",
    from: "from",
    perNight: "a night",
    currency: "Currency",
    dzd: "Dinars",
    eur: "Euros",
    approx: "Euros at 250 DA, for reference.",
    all: "Compare the seven apartments",
  },
  chapters: {
    title: "A day in Filfila",
    lead: "Almost everything is on foot: the sea, the water park, the restaurants on the seafront.",
    items: [
      {
        title: "Morning, the beach on foot",
        text: "Seven hundred metres to the Jeanne d’Arc beach: a ten-minute walk, and the car stays parked.",
        alt: "Jeanne d’Arc beach from the air, turquoise water and rows of parasols",
      },
      {
        title: "Afternoon, Rusica Park",
        text: "The residence sits between Rusica Park and the Royal Tulip, near the Marina d’Or water park: children have plenty to do.",
        alt: "Rusica Park water park from the air, pools and slides",
      },
      {
        title: "Evening, the seafront",
        text: "The parasols fold, the sun goes down over the bay, and the seafood restaurants open their terraces.",
        alt: "Beach at sunset, parasols facing a calm sea",
      },
      {
        title: "Night, at home",
        text: "New air conditioning in every apartment, a jacuzzi and sauna in the F2 suite, a private terrace on the F3.",
        alt: "Living room of an F2 apartment in warm evening light, sofa and low table",
      },
    ],
  },
  amenities: {
    title: "What every stay includes",
  },
  reviews: {
    title: "In our guests’ words",
    rating: "{rating} out of 5 on Google",
    readAll: "Read the reviews on Google",
    translated: "Translated from French",
  },
  where: {
    title: "Filfila, between Skikda and the sea",
    lead: "A quiet, secure residential district on the Mediterranean coast.",
    stops: [
      { distance: "0 m", label: "Résidence Oasis" },
      { distance: "700 m", label: "The beach, 10 minutes on foot" },
      { distance: "20 km", label: "Skikda" },
      { distance: "100 km", label: "Constantine" },
    ],
    rulerLabel: "Distances from the residence",
    arrival: "Arrival from 2 pm",
    departure: "Departure before noon",
    address: "Address",
    openMap: "Open in Google Maps",
  },
  close: {
    title: "Send us your dates",
    lead: "One night paid by CCP confirms the booking. The balance is paid on arrival, in dinars or euros, with no security hold.",
    call: "Call {phone}",
  },
};
