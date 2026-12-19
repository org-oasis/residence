import { Buffer } from "node:buffer";
import type { Route } from "@playwright/test";
import { expect, test } from "./fixtures";

const apartment = "/en/apartments/f2-jacuzzi-3/";
const clock = new Date("2026-12-19T12:00:00Z");
const historicalBooking = {
  id: "72053785-bbb3-4f7b-aee2-cd0f1cc7e28a",
  apartment_id: "3",
  source: "synthetic",
  start_date: "2026-09-05",
  end_date: "2026-09-07",
  created_at: "2026-09-01T00:00:00Z",
};
const cors = { "Access-Control-Allow-Origin": "*" };

async function bookingResponse(route: Route, rows: unknown, status = 200) {
  await route.fulfill({ json: rows, status, headers: cors });
}

test("availability loads on scroll and exposes three full months of read-only booking history", async ({
  page, serveBookingRequests,
}) => {
  const requests: URL[] = [];
  serveBookingRequests(async (route, url) => {
    expect(route.request().method()).toBe("GET");
    expect(url.pathname).toBe("/rest/v1/bookings");
    requests.push(url);
    await bookingResponse(route, [historicalBooking]);
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.clock.setFixedTime(clock);
  await page.goto(apartment);
  const opener = page.locator(".stage__full");
  // Opening the gallery also gives a signal that hydration is complete.
  await opener.click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  expect(requests).toHaveLength(0);

  await page.locator("#apt-calendar").scrollIntoViewIfNeeded();
  const previous = page.getByRole("button", { name: "Go to the Previous Month" });
  await expect(previous).toBeEnabled();
  await expect.poll(() => requests.length).toBe(1);
  expect(requests[0].searchParams.get("end_date")).toBe("gte.2026-09-01");
  expect(requests[0].searchParams.get("apartment_id")).toBe("eq.3");
  expect(requests[0].searchParams.get("select")).not.toMatch(/\bnote\b/);
  for (let i = 0; i < 3; i++) {
    // DayPicker keeps an aria-hidden copy of the outgoing navigation during animation.
    await expect(previous).toHaveCount(1);
    await previous.click();
  }
  const blocked = page.locator(`[data-day="${historicalBooking.start_date}"].rdp-booked-public`);
  await expect(blocked).toHaveAttribute("data-disabled", "true");
  await expect(blocked).toHaveCSS("background-color", "rgb(254, 226, 226)");
  await expect(previous).toBeDisabled();
});

test("failed availability hides the date grid and recovers through retry", async ({ page, serveBookingRequests }) => {
  let available = false;
  serveBookingRequests(async (route, url) => {
    expect(route.request().method()).toBe("GET");
    expect(url.pathname).toBe("/rest/v1/bookings");
    await bookingResponse(route, available ? [historicalBooking] : { message: "Synthetic backend failure" }, available ? 200 : 400);
  });
  await page.clock.setFixedTime(clock);
  await page.goto(`${apartment}#apt-calendar`);
  const retry = page.getByRole("button", { name: "Retry", exact: true });
  await expect(retry).toBeVisible();
  await expect(page.locator(".rdp-root")).toHaveCount(0);
  await expect(page.getByText("Synthetic backend failure", { exact: false })).toHaveCount(0);
  available = true;
  await retry.click();
  await expect(page.locator(".rdp-root")).toBeVisible();
  await expect(retry).toHaveCount(0);
});

test("listing availability opens from the keyboard and returns focus to the card", async ({ page }) => {
  const requests: string[] = [];
  page.on("request", (request) => {
    const path = new URL(request.url()).pathname;
    if (path === "/rest/v1/bookings" || /\/CalendarAvailability-.*\.js$/.test(path)) requests.push(path);
  });
  await page.goto("/en/apartments/", { waitUntil: "networkidle" });
  const opener = page.getByRole("button", { name: "Availability", exact: true }).first();
  await opener.focus();
  await expect(opener).toBeFocused();
  expect(requests).toEqual([]);
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog", { name: "Availability" });
  await expect(dialog.locator(".rdp-root")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(opener).toBeFocused();
  expect(requests.filter((path) => path === "/rest/v1/bookings")).toHaveLength(1);
});

for (const isOwner of [true, false]) {
  test(isOwner ? "owners can recover from an unsuccessful booking update" : "calendar notes stay private for signed-in non-owners", async ({
    page, serveBookingRequests,
  }) => {
    const user = {
      id: "2d162ce1-bb99-473a-8aa9-b978f7d5395c",
      email: "owner@example.test",
      aud: "authenticated",
      role: "authenticated",
      app_metadata: {},
      user_metadata: {},
      created_at: clock.toISOString(),
    };
    const exp = Math.floor(clock.getTime() / 1000) + 3600;
    const encode = (value: object) => Buffer.from(JSON.stringify(value)).toString("base64url");
    // Synthetic session. No request is sent outside the local test page.
    const token = `${encode({ alg: "HS256", typ: "JWT" })}.${encode({ sub: user.id, exp })}.fixture`;
    const note = "Synthetic owner note";
    const upcoming = {
      ...historicalBooking,
      source: "manual:fixture",
      start_date: "2027-01-05",
      end_date: "2027-01-07",
    };
    let checked = false;
    let privateReads = 0;
    let edits = 0;
    let storedNote = note;
    const operations: string[] = [];
    serveBookingRequests(async (route, url) => {
      const request = route.request();
      const operation = `${request.method()} ${url.pathname}`;
      operations.push(operation);
      if (operation === "POST /auth/v1/otp") {
        expect(request.postDataJSON()).toMatchObject({ email: user.email, create_user: false });
        return bookingResponse(route, {});
      }
      if (operation === "POST /auth/v1/verify") {
        expect(request.postDataJSON()).toMatchObject({ email: user.email, token: "12345678", type: "email" });
        return bookingResponse(route, { access_token: token, refresh_token: "fixture-refresh", expires_in: 3600, token_type: "bearer", user });
      }
      if (operation === "POST /rest/v1/rpc/calendar_is_admin") {
        expect(request.headers().authorization).toBe(`Bearer ${token}`);
        checked = true;
        return bookingResponse(route, isOwner);
      }
      if (operation === "POST /auth/v1/logout") return bookingResponse(route, {});
      if (operation === "PATCH /rest/v1/bookings") {
        expect(checked && isOwner).toBe(true);
        expect(request.headers().authorization).toBe(`Bearer ${token}`);
        expect(url.searchParams.get("id")).toBe(`eq.${upcoming.id}`);
        expect(url.searchParams.get("apartment_id")).toBe("eq.3");
        expect(url.searchParams.get("end_date")).toBe("gte.2026-12-19");
        if (++edits === 1) return bookingResponse(route, []);
        storedNote = request.postDataJSON().note;
        return bookingResponse(route, [{ id: upcoming.id }]);
      }
      if (operation === "GET /rest/v1/bookings") {
        if (/\bnote\b/.test(url.searchParams.get("select") ?? "")) {
          expect(checked && isOwner).toBe(true);
          expect(request.headers().authorization).toBe(`Bearer ${token}`);
          privateReads++;
          return bookingResponse(route, [{ ...upcoming, note: storedNote }]);
        }
        expect(request.headers().authorization).not.toBe(`Bearer ${token}`);
        return bookingResponse(route, [upcoming]);
      }
      throw new Error(`Unexpected mock request: ${operation}`);
    });
    await page.clock.setFixedTime(clock);
    await page.goto(`${apartment}#apt-calendar`);
    await expect(page.locator(".rdp-root")).toBeVisible();
    expect(privateReads).toBe(0);
    await expect(page.getByText(note, { exact: true })).toHaveCount(0);
    await page.locator("summary").filter({ hasText: /^Manage calendar$/ }).click();
    await page.getByLabel("Email address", { exact: true }).fill(user.email);
    await page.getByRole("button", { name: "Send sign-in code" }).click();
    await page.getByLabel(/Sign-in code/).fill("12345678");
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    await expect.poll(() => checked).toBe(true);
    const signOut = page.getByRole("button", { name: "Sign out", exact: true });
    if (isOwner) {
      await expect(signOut).toBeVisible();
      await expect.poll(() => privateReads).toBeGreaterThan(0);
      await page.getByRole("button", { name: new RegExp(note) }).click();
      const dialog = page.getByRole("dialog", { name: "Edit booking" });
      const updatedNote = "Updated synthetic owner note";
      await dialog.getByRole("textbox", { name: "Note (admin-only)" }).fill(updatedNote);
      await dialog.getByRole("button", { name: "Save", exact: true }).click();
      await expect(dialog.getByRole("alert")).toHaveText(/could not save this booking/i);
      await dialog.getByRole("button", { name: "Save", exact: true }).click();
      await expect(dialog).toHaveCount(0);
      await expect(page.getByText(updatedNote, { exact: true }).first()).toBeVisible();
      expect(edits).toBe(2);
    } else {
      await expect(page.getByRole("status").filter({ hasText: "This account cannot manage the calendar." })).toBeVisible();
      expect(privateReads).toBe(0);
    }
    await signOut.click();
    await expect(signOut).toHaveCount(0);
    await expect.poll(() => operations.includes("POST /auth/v1/logout")).toBe(true);
    await expect(page.locator(".rdp-root")).toBeVisible();
    await expect(page.getByText(storedNote, { exact: true })).toHaveCount(0);
  });
}
