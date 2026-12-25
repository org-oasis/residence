import { expect, test as base, type Route } from "@playwright/test";

/** The address of the booked dates of one apartment. */
export const CALENDAR_FILE = /^https:\/\/calendar\.residence-oasis\.com\/([1-7])\.json$/;

type TestFixtures = {
  serveBookingRequests: (handler: (route: Route, url: URL) => Promise<void>) => void;
};

export const test = base.extend<TestFixtures>({
  serveBookingRequests: [async ({ context, baseURL }, use) => {
    const origin = new URL(baseURL!).origin;
    const cors = {
      "Access-Control-Allow-Origin": "*",
    };
    let respond: ((route: Route, url: URL) => Promise<void>) | undefined;
    await context.route("**/*", async (route) => {
      const request = route.request();
      const url = new URL(request.url());
      if (url.origin === origin) return route.continue();
      const [, apartmentId] = CALENDAR_FILE.exec(request.url()) ?? [];
      if (apartmentId) {
        if (respond) return respond(route, url);
        return route.fulfill({ json: { apartment_id: apartmentId, updated_at: new Date().toISOString(), bookings: [] }, headers: cors });
      }
      // Keep every test local, including pages with maps and external links.
      return route.abort();
    });
    await use((handler) => { respond = handler; });
  }, { auto: true }],
});

export { expect };
