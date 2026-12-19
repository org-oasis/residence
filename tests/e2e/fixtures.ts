import { expect, test as base, type Route } from "@playwright/test";

type TestFixtures = {
  serveBookingRequests: (handler: (route: Route, url: URL) => Promise<void>) => void;
};

export const test = base.extend<TestFixtures>({
  serveBookingRequests: [async ({ context, baseURL }, use) => {
    const origin = new URL(baseURL!).origin;
    const cors = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, PATCH, DELETE, OPTIONS",
      "Access-Control-Allow-Headers": "*",
    };
    let respond: ((route: Route, url: URL) => Promise<void>) | undefined;
    const unexpected: string[] = [];
    await context.route("**/*", async (route) => {
      const request = route.request();
      const url = new URL(request.url());
      const method = request.method();
      if (url.origin === origin) return route.continue();
      if (url.pathname.startsWith("/rest/v1/") || url.pathname.startsWith("/auth/v1/")) {
        if (method === "OPTIONS") return route.fulfill({ status: 204, headers: cors });
        if (respond) return respond(route, url);
        if (method === "GET" && url.pathname === "/rest/v1/bookings") {
          return route.fulfill({ json: [], headers: cors });
        }
        unexpected.push(`${method} ${url.pathname}`);
      }
      // Keep every test local, including pages with maps and external links.
      return route.abort();
    });
    await use((handler) => { respond = handler; });
    expect(unexpected).toEqual([]);
  }, { auto: true }],
});

export { expect };
