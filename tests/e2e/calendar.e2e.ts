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
  const upcoming = {
    ...historicalBooking,
    id: "70df18a4-a87c-438c-b01e-873582818761",
    start_date: "2026-12-21",
    end_date: "2026-12-23",
  };
  serveBookingRequests(async (route, url) => {
    expect(route.request().method()).toBe("GET");
    expect(url.pathname).toBe("/rest/v1/bookings");
    requests.push(url);
    await bookingResponse(route, [historicalBooking, upcoming]);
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
  // Past days are disabled regardless of occupancy. Check the booking rule independently.
  const day = (date: string) => page.locator(`[data-day="${date}"]`);
  for (const date of [upcoming.start_date, "2026-12-22", upcoming.end_date]) {
    await expect(day(date)).toHaveClass(/rdp-booked-public/);
    await expect(day(date)).toHaveAttribute("data-disabled", "true");
  }
  await expect(day(upcoming.start_date)).toHaveClass(/rdp-booking-start/);
  await expect(day(upcoming.end_date)).toHaveClass(/rdp-booking-end/);
  await expect(day("2026-12-24")).not.toHaveClass(/rdp-booked-public/);
  await expect(day("2026-12-24")).not.toHaveAttribute("data-disabled", "true");
  for (let i = 0; i < 3; i++) {
    // DayPicker keeps an aria-hidden copy of the outgoing navigation during animation.
    await expect(previous).toHaveCount(1);
    await previous.click();
  }
  const blocked = page.locator(`[data-day="${historicalBooking.start_date}"].rdp-booked-public`);
  await expect(blocked).toHaveAttribute("data-disabled", "true");
  await expect(blocked).toHaveCSS("text-decoration-line", "line-through");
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

test("guests see availability only, with nothing to sign in to or edit", async ({ page }) => {
  await page.clock.setFixedTime(clock);
  for (const locale of ["fr", "en", "ar"]) {
    await page.goto(`${apartment.replace("/en/", `/${locale}/`)}#apt-calendar`);
    const calendar = page.locator('section[aria-labelledby="apt-calendar"]');
    await expect(calendar.locator(".rdp-root")).toBeVisible();
    await expect(calendar.locator("details, form, input, textarea")).toHaveCount(0);
  }
});
