import { expect, test } from "./fixtures";

const apartment = "/fr/apartments/f2-jacuzzi-3/";

test.describe("static recovery", () => {
  test.use({ javaScriptEnabled: false });

  test("a direct missing URL returns a usable, unindexed 404", async ({ page }) => {
    const response = await page.goto("/ar/apartments/unknown-apartment/");
    expect(response?.status()).toBe(404);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /\bnoindex\b/);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
    await expect(page.locator('main a[href="/fr/"]').first()).toBeVisible();
  });
});

test("blog pagination and locale links work in the static deployment", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/en/blog/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await page.getByRole("link", { name: "Next page" }).click();
  await expect(page).toHaveURL(/\/en\/blog\/page\/2\/$/);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/en\/blog\/page\/2\/$/);
  await page.locator('header a[hreflang="ar"]').click();
  await expect(page).toHaveURL(/\/ar\/blog\/page\/2\/$/);
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL(/\/en\/blog\/page\/2\/$/);
  expect(errors).toEqual([]);
});

test("a failed blog data request gives readers a localized recovery page", async ({ page }) => {
  await page.goto("/en/blog/", { waitUntil: "networkidle" });
  await page.route(/\/en\/blog\/page\/2(?:\/_)?\.data(?:\?.*)?$/, (route) => route.fulfill({ status: 503 }));
  await page.getByRole("link", { name: "Next page" }).click();
  await expect(page.getByRole("heading", { name: "Page unavailable" })).toBeVisible();
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /\bnoindex\b/);
  await expect(page.locator('main a[href="/en/"]')).toBeVisible();
  await expect(page.locator('main a[href="/en/contact/"]')).toBeVisible();
});

test("a calendar deep link hydrates cleanly and keeps its query and fragment when switching language", async ({ page }) => {
  const hydrationErrors: string[] = [];
  page.on("pageerror", (error) => hydrationErrors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error" && /hydrat|didn't match|server-rendered|Minified React error/i.test(message.text())) {
      hydrationErrors.push(message.text().split("\n")[0]);
    }
  });
  const suffix = "?source=guide#apt-calendar";
  await page.goto(apartment.replace("/fr/", "/en/") + suffix);
  const french = page.locator('header a[hreflang="fr"]');
  await expect(french).toHaveAttribute("href", apartment + suffix);
  await french.focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL((url) => url.pathname + url.search + url.hash === apartment + suffix);
  await expect(page.locator("html")).toHaveAttribute("lang", "fr");
  expect(hydrationErrors).toEqual([]);
});

test("the apartment gallery keeps keyboard focus and follows RTL arrows", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(apartment.replace("/fr/", "/ar/"));
  const opener = page.locator(".stage__full");
  await opener.focus();
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("img")).toHaveAttribute("src", /\/3-F2\/01\.avif$/);
  await page.keyboard.press("ArrowLeft");
  await expect(dialog.getByRole("img")).toHaveAttribute("src", /\/3-F2\/02\.avif$/);
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(opener).toBeFocused();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  await page.locator("#apt-calendar").scrollIntoViewIfNeeded();
  await expect(page.locator(".rdp-root")).toHaveAttribute("dir", "rtl");
});

test("an optional viewer chunk failure leaves booking actions usable", async ({ page }) => {
  await page.route(/\/FullscreenImageViewer-[\w-]+\.js$/, (route) => route.abort());
  await page.goto(apartment.replace("/fr/", "/en/"), { waitUntil: "networkidle" });
  await page.locator(".stage__full").click();
  await expect(page.getByRole("alert").filter({ hasText: /photo viewer/i })).toBeVisible();
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.locator('.pdp-hero a[href^="https://wa.me/"]')).toBeVisible();
});

test("a missing fullscreen photo leaves the remaining photos navigable", async ({ page }) => {
  await page.route(/\/assets\/3-F2\/02\.avif$/, (route) => route.fulfill({ status: 404 }));
  await page.goto(apartment.replace("/fr/", "/en/"), { waitUntil: "networkidle" });
  await page.locator(".stage__full").click();
  const dialog = page.getByRole("dialog");
  const next = dialog.getByRole("button", { name: "Next photo" });
  await next.click();
  await expect(dialog.getByRole("status").filter({ hasText: /photo could not load/i })).toBeVisible();
  await next.click();
  await expect(dialog.getByRole("img")).toHaveAttribute("src", /\/3-F2\/03\.avif$/);
  await expect(dialog.getByRole("status").filter({ hasText: /photo could not load/i })).toHaveCount(0);
});

test("the mobile menu stays closed after resizing through its desktop breakpoint", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/en/", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Open menu" }).click();
  const menu = page.locator("#mobile-navigation");
  await expect(menu).toBeVisible();
  await page.setViewportSize({ width: 1024, height: 768 });
  await expect(menu).toBeHidden();
  await expect(menu).toHaveAttribute("hidden", "");
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.getByRole("button", { name: "Open menu" })).toHaveAttribute("aria-expanded", "false");
  await expect(menu).toBeHidden();
});

test("the header has no glass at the top of a page and gets it once scrolled", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/fr/contact/", { waitUntil: "networkidle" });
  const header = page.getByRole("banner");
  const glass = () => header.evaluate((bar) => getComputedStyle(bar, "::before").opacity);
  await expect.poll(glass).toBe("0");
  // The open menu needs its ground, even at the top.
  await page.getByRole("button", { name: "Ouvrir le menu" }).click();
  await expect.poll(glass).toBe("1");
  await page.getByRole("button", { name: "Fermer le menu" }).click();
  await expect.poll(glass).toBe("0");
  await page.evaluate(() => window.scrollTo(0, 120));
  await expect.poll(glass).toBe("1");
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect.poll(glass).toBe("0");
});
