/**
 * Home page copy (English). Every fact here comes from the owner's own data:
 * the 700 m and 10 minutes, 240 Mbps, the one-night CCP deposit, the 10 % from
 * 7 nights, 20 km to Skikda and 100 km to Constantine. Prices and the Google
 * rating are read from src/data at render time, never written here.
 */
export const landingEn = {
  hero: {
    titleLines: ["Apartments in Filfila,", "a walk from the beach"],
    lead: "From a studio to a two-bedroom with a terrace, find your place to stay near Skikda.",
    book: "Book on WhatsApp",
    browse: "See the apartments",
    beachValue: "700 m",
    beachLabel: "to the beach",
    ratingLabel: "on Google",
    fromLabel: "a night, off season",
    imageAlt: "Aerial view of Jeanne d’Arc beach and its turquoise shore in Filfila",
  },
  statement: {
    title: "Make yourself at home",
    text: "Cook when you like, cool off after the beach and connect to 240 Mbps fibre. You book directly with the owner, with one night’s deposit and the rest on arrival.",
  },
  board: {
    title: "Seven apartments to compare",
    lead: "Compare space, capacity and nightly rates. Save 10% from seven nights.",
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
    lead: "From the morning swim to dinner by the water.",
    choose: "Choose a time of day",
    unavailable: "Photo unavailable",
    items: [
      {
        label: "Morning",
        title: "A morning swim",
        text: "Jeanne d’Arc beach is a ten-minute walk away. Leave the car parked and head straight for the water.",
        alt: "Jeanne d’Arc beach from the air, turquoise water and rows of parasols",
      },
      {
        label: "Afternoon",
        title: "An afternoon at the water park",
        text: "Take the children to the pools and slides. The residence sits between Rusica Park and the Royal Tulip, close to Marina d’Or.",
        alt: "Rusica Park water park from the air, pools and slides",
      },
      {
        label: "Evening",
        title: "Dinner by the bay",
        text: "Watch the sun set over the bay, then sit down to dinner on a seafront terrace.",
        alt: "Beach at sunset, parasols facing a calm sea",
      },
      {
        label: "Night",
        title: "Back to your apartment",
        text: "Cool off in your own space. The F2 suite has a jacuzzi and sauna, and the F3 has a private terrace.",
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
