import { expect, test } from "./fixtures";

const apartment = "/fr/apartments/f2-jacuzzi-3/";

test("the first screen leaves room for the coast and the booking actions", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/fr/");
  const heading = page.getByRole("heading", { level: 1 });
  await expect(heading).toContainText(/Filfila/i);
  expect(await heading.evaluate((element) => parseFloat(getComputedStyle(element).fontSize))).toBeLessThanOrEqual(60);

  await page.setViewportSize({ width: 390, height: 844 });
  expect(await heading.evaluate((element) => parseFloat(getComputedStyle(element).fontSize))).toBeLessThanOrEqual(36);
  const actions = page.locator(".hero__actions");
  await expect(actions.getByRole("link", { name: /WhatsApp/i })).toBeInViewport();
  await expect(actions.locator('a[href="/fr/apartments/"]')).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});

test("a guest can change itinerary scenes by keyboard and return to the first scene", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/fr/");
  const itinerary = page.locator(".chapters");
  const morning = itinerary.getByRole("radio", { name: "Matin", exact: true });
  const afternoon = itinerary.getByRole("radio", { name: "Après-midi", exact: true });
  await expect(morning).toBeChecked();
  await expect(afternoon).toBeEnabled();
  await morning.focus();
  await page.keyboard.press("ArrowRight");
  await expect(afternoon).toBeFocused();
  await expect(afternoon).toBeChecked();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  await expect(morning).toBeFocused();
  await expect(morning).toBeChecked();
  await expect(itinerary.getByRole("img")).toHaveCount(1);
  await expect(itinerary.getByRole("img")).toBeVisible();
});

test.describe("prerendered browsing", () => {
  test.use({ javaScriptEnabled: false });

  test("the itinerary and apartment inventory both work without JavaScript", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/fr/");
    const itinerary = page.locator(".chapters");
    const original = await itinerary.getByRole("img").getAttribute("src");
    await itinerary.locator("label[for='filfila-scene-3']").click();
    await expect(itinerary.getByRole("radio", { name: "Nuit", exact: true })).toBeChecked();
    await expect(itinerary.getByRole("img")).not.toHaveAttribute("src", original ?? "");

    await page.goto("/fr/apartments/");
    await page.locator('main a[href="#logements"]').click();
    await expect(page).toHaveURL(/\/fr\/apartments\/#logements$/);
    const catalog = page.locator("#logements");
    const apartmentLinks = catalog.locator('h3 a[href^="/fr/apartments/"]');
    await expect(apartmentLinks).toHaveCount(7);
    await catalog.locator(`h3 a[href="${apartment}"]`).click();
    await expect(page).toHaveURL(/\/fr\/apartments\/f2-jacuzzi-3\/$/);
    await expect(page.locator('.pdp-hero a[href^="https://wa.me/"]')).toBeVisible();
  });
});

test("the itinerary changes state without spatial motion in Arabic", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/ar/");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  const itinerary = page.locator(".chapters");
  const original = await itinerary.getByRole("img").getAttribute("src");
  await itinerary.getByRole("radio").first().focus();
  await page.keyboard.press("ArrowLeft");
  await expect(itinerary.getByRole("radio").nth(1)).toBeChecked();
  await expect(itinerary.getByRole("radio").nth(1)).toBeFocused();
  await expect(itinerary.getByRole("img")).not.toHaveAttribute("src", original ?? "");
  const spatial = await itinerary.evaluate((element) => element.getAnimations({ subtree: true }).some((animation) => {
    const effect = animation.effect;
    return effect instanceof KeyframeEffect && effect.getKeyframes().some(({ transform, clipPath, translate, scale }) =>
      transform || clipPath || translate || scale);
  }));
  expect(spatial).toBe(false);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});

test("quick filters announce the results and return to all seven apartments", async ({ page }) => {
  await page.goto("/en/apartments/", { waitUntil: "networkidle" });
  const catalog = page.locator("#logements");
  const studio = catalog.getByRole("button", { name: "Studio", exact: true });
  const results = catalog.getByRole("status");
  await expect(results).toContainText(/7/);
  await studio.focus();
  await page.keyboard.press("Enter");
  await expect(studio).toBeFocused();
  await expect(studio).toHaveAttribute("aria-pressed", "true");
  await expect(results).toContainText(/\b1\b/);
  await expect(catalog.locator('h3 a[href^="/en/apartments/"]')).toHaveCount(1);
  await catalog.getByRole("button", { name: "F3", exact: true }).click();
  await catalog.getByRole("button", { name: /^(All|All apartments)$/i }).click();
  await expect(catalog.locator('h3 a[href^="/en/apartments/"]')).toHaveCount(7);
  await expect(results).toContainText(/7/);
});

test("resetting an empty result set restores the choices and keyboard focus", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/en/apartments/", { waitUntil: "networkidle" });
  const catalog = page.locator("#logements");
  await catalog.getByRole("button", { name: "Studio", exact: true }).click();
  await catalog.getByRole("button", { name: "More filters", exact: true }).click();
  await catalog.getByLabel("Minimum capacity").selectOption("6");
  await expect(catalog.getByRole("status")).toContainText(/\b0\b/);
  await expect(catalog.getByRole("heading", { name: "No apartments match your filters" })).toBeVisible();
  const reset = catalog.getByRole("button", { name: "Reset Filters", exact: true }).last();
  await reset.focus();
  await page.keyboard.press("Enter");
  await expect(catalog.getByRole("button", { name: "All apartments", exact: true })).toBeFocused();
  await expect(catalog.locator('h3 a[href^="/en/apartments/"]')).toHaveCount(7);
});
