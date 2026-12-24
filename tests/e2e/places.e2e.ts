import { expect, test } from "./fixtures";

for (const lang of ["fr", "ar"]) {
  test(`${lang}: the restaurants page fits a phone and its button leads to the nearest addresses`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 780 });
    await page.goto(`/${lang}/restaurants/`);
    await expect(page.locator("h1")).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);

    await page.locator(".phero__actions a").click();
    await expect(page.locator("#restaurants-rusica-park h2")).toBeInViewport();
    await expect(page.locator('a[href="tel:+21339395599"]')).toHaveCount(1);
    await expect(page.locator('a.grating[href*="query_place_id="]')).toHaveCount(27);
    await expect(page.locator("#restaurants-rusica-park a.grating, #restaurants-royal-tulip a.grating")).toHaveCount(0);
  });
}

test("the attractions page shows every free photo and leads to the restaurants", async ({ page }) => {
  await page.goto("/en/attractions/");
  const photos = page.locator('main img[src^="/assets/ATTRACTIONS/"]');
  const count = await photos.count();
  expect(count).toBeGreaterThan(10);
  for (let i = 0; i < count; i++) {
    const photo = photos.nth(i);
    await photo.scrollIntoViewIfNeeded();
    await expect.poll(() => photo.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
  }

  await page.locator('main a[href="/en/restaurants/"]').click();
  await expect(page).toHaveURL(/\/en\/restaurants\/$/);
  await expect(page.locator("h1")).toHaveText("Restaurants in Skikda, Stora and Filfila");
});
