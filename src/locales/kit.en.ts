/**
 * Copy of the shared immersive kit (English): the booking bar on every page,
 * the apartment page laid out as a product page, and the comparison table.
 * Facts only from the owner's data: 700 m and 10 minutes to the beach, one
 * night's deposit with the rest on arrival, 10 % from 7 nights. Prices and the
 * Google rating are read from src/data at render time, never written here.
 * kit.fr.ts and kit.ar.ts are typed from this object.
 */
export const kitEn = {
  bar: {
    label: "Booking",
    from: "from",
    perNight: "a night",
    book: "Book",
    bookOn: "Book on WhatsApp",
    prev: "Previous apartment",
    next: "Next apartment",
    lines: [
      "One night's deposit, the rest on arrival",
      "700 m from Jeanne d’Arc beach",
      "Booked direct with the owner",
    ],
  },
  detail: {
    chipBeach: "700 m from the sea",
    chipDirect: "Booked direct",
    rating: "{rating} on Google",
    guests: "Up to {n} guests",
    size: "{n} m² to yourselves",
    pick: "Choose an apartment",
    photo: "Photo {i} of {n}",
    prevPhoto: "Previous photo",
    nextPhoto: "Next photo",
    fullscreen: "View full screen",
    closePhoto: "Close photo viewer",
    photoUnavailable: "This photo could not load.",
    loadingPhotoViewer: "Loading photo viewer…",
    photoViewerUnavailable: "The photo viewer could not open. Reload the page to try again.",
    trustDeposit: "One night's deposit",
    trustArrival: "The rest on arrival",
    essentials: "The essentials",
    beachEyebrow: "Filfila, on foot",
    beachTitle: "The beach is ten minutes away.",
    beachText: "Leave the car where it is. Jeanne d’Arc beach is 700 m from the door, and the waterfront restaurants are a walk away too.",
    beachStat: "700 m",
    beachStatLabel: "to the beach, 10 minutes on foot",
    pricesTitle: "Prices through the year",
    pricesLead: "One rate a night for the whole apartment. From 7 nights, 10 % off.",
    now: "Now",
    stepsTitle: "Message. Confirm. Arrive.",
    stepsLead: "No platform in between: you talk to the owner.",
  },
  compare: {
    title: "Compare the apartments",
    lead: "Seven apartments in four kinds, all in the same residence.",
    kind: "Apartment",
    guests: "Guests",
    size: "Size",
    count: "In the residence",
    extra: "Its own extra",
    from: "From",
    extras: {
      studio: "The lowest price",
      f2: "A separate bedroom",
      f2jacuzzi: "Jacuzzi and sauna",
      f3: "Terrace and balcony",
    },
    see: "See",
  },
  count: {
    apartments: "{n} apartments",
    photos: "{n} photos",
  },
};
