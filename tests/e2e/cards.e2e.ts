import { expect, test } from "./fixtures";

for (const [lang, width] of [["fr", 360], ["en", 360], ["ar", 360], ["fr", 390]] as const) {
  test(`${lang}: guests, size and floor hold on one line at ${width}px, under the ratings`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto(`/${lang}/apartments/`);
    const cards = await page.locator(".catalog-card").evaluateAll((elements) => elements.map((card) => {
      const rows = (selector: string) => {
        const boxes = [...card.querySelectorAll(`${selector} > *`)].map((item) => item.getBoundingClientRect());
        return { lines: new Set(boxes.map((box) => Math.round(box.top + box.height / 2))).size, bottom: Math.max(...boxes.map((box) => box.bottom)), top: Math.min(...boxes.map((box) => box.top)) };
      };
      const [facts, ratings] = [rows(".catalog-card__meta"), rows(".ratings")];
      return { facts: facts.lines, ratings: ratings.lines, inOrder: ratings.top < facts.top };
    }));
    expect(cards).toEqual(Array(7).fill({ facts: 1, ratings: 1, inOrder: true }));
  });
}
