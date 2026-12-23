const DAY_MS = 24 * 60 * 60 * 1000;
const MAX_NIGHTS = 90;

/** A request that cannot be answered. Its message is written for the agent to read. */
export class StayError extends Error {}

function parseDay(value, label) {
  const time = Date.parse(`${value}T00:00:00Z`);
  // "2027-02-31" would otherwise slide into March.
  if (Number.isNaN(time) || new Date(time).toISOString().slice(0, 10) !== value) {
    throw new StayError(`${label} must be a real date written YYYY-MM-DD, not "${value}".`);
  }
  return time;
}

function ratesOn(pricing, time) {
  const day = new Date(time).toISOString().slice(5, 10);
  return pricing.seasons.find(({ from, to }) => day >= from && day < to)?.rates ?? pricing.base;
}

/** What one apartment costs for the stay, at the published rates. */
function priceFor(apartment, pricing, nights, guests) {
  const nightly = nights.map((time) => ratesOn(pricing, time)[apartment.tier]);
  const nightsTotal = nightly.reduce((sum, rate) => sum + rate, 0);
  const { minNights, percentOff } = pricing.longStay;
  const discount = nights.length >= minNights ? Math.round((nightsTotal * percentOff) / 100) : 0;
  const extraGuests = Math.max(0, guests - apartment.guests);
  const extraGuestsTotal = extraGuests * pricing.extraGuest.perNight * nights.length;
  const totalDzd = nightsTotal - discount + extraGuestsTotal;
  return {
    apartment: apartment.slug,
    number: apartment.number,
    nightsTotalDzd: nightsTotal,
    longStayDiscountDzd: discount,
    extraGuests,
    extraGuestsTotalDzd: extraGuestsTotal,
    totalDzd,
    totalEurApprox: Math.round(totalDzd / pricing.dzdPerEur),
  };
}

/** Estimates for one apartment, or for each one that can take the guests, cheapest first. */
export function estimateStay(site, { arrival, departure, guests = 1, apartment }, now = Date.now()) {
  const { pricing, apartments } = site;
  const start = parseDay(arrival, "arrival");
  const count = Math.round((parseDay(departure, "departure") - start) / DAY_MS);
  if (count < 1) throw new StayError("departure must be after arrival.");
  if (count > MAX_NIGHTS) throw new StayError(`A stay longer than ${MAX_NIGHTS} nights has no published price: ask on WhatsApp.`);
  // One day of margin: it may still be yesterday where the guest is.
  if (start < now - 2 * DAY_MS) throw new StayError("arrival is in the past.");

  const asked = apartment ? apartments.filter(({ slug }) => slug === apartment) : apartments;
  if (!asked.length) {
    throw new StayError(`No apartment "${apartment}". Use one of: ${apartments.map(({ slug }) => slug).join(", ")}.`);
  }
  const fitting = asked.filter((home) => guests <= home.guests + pricing.extraGuest.max);
  if (!fitting.length) throw new StayError(`Too many guests for ${apartment ?? "one apartment"}: ${guests}.`);

  const nights = Array.from({ length: count }, (_, index) => start + index * DAY_MS);
  return {
    arrival,
    departure,
    nights: count,
    guests,
    estimates: fitting.map((home) => priceFor(home, pricing, nights, guests)).sort((a, b) => a.totalDzd - b.totalDzd),
  };
}
