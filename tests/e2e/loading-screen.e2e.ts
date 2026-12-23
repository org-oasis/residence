import type { Page } from "@playwright/test";
import { expect, test } from "./fixtures";

/** The link of the wide menu; the phone menu holds another, hidden here. */
const contact = (page: Page) => page.getByRole("banner").getByRole("link", { name: "Contact", exact: true });
const contactFiles = /\/assets\/(?:Contact|contact)[^/]*\.js|contact\/_\.data/;
const screen = (page: Page) => page.locator(".loading-screen");

/** Past the first page of the visit, whose own cover is tested apart. */
async function openVisited(page: Page, path: string) {
  await page.addInitScript(() => sessionStorage.setItem("visited", "1"));
  await page.goto(path);
  await expect(page.locator("html")).not.toHaveAttribute("data-loading");
}

test("at rest the loading screen takes no room and hides nothing", async ({ page }) => {
  await openVisited(page, "/fr/");
  await expect(screen(page)).toBeHidden();
  expect(await page.locator("main").evaluate((main) => main.getBoundingClientRect().top)).toBe(0);
});

test.describe("with motion", () => {
  test.use({ reducedMotion: "no-preference" });

  test("a page fades in over the last one and nothing slides", async ({ page }) => {
    await openVisited(page, "/fr/");
    await page.evaluate(() => {
      const start = document.startViewTransition.bind(document);
      document.startViewTransition = ((update: () => void) => {
        const transition = start(update);
        void transition.ready.then(() => {
          const frames = document.getAnimations()
            .filter((animation) => (animation.effect as KeyframeEffect).pseudoElement === "::view-transition-new(root)")
            .flatMap((animation) => (animation.effect as KeyframeEffect).getKeyframes());
          Object.assign(window, { pageFrames: frames.map(({ opacity, transform, translate }) => ({ opacity, transform, translate })) });
        });
        return transition;
      }) as typeof document.startViewTransition;
    });
    await contact(page).click();
    await expect(page).toHaveURL(/\/fr\/contact\/$/);
    const frames = () => page.evaluate(() => (window as unknown as { pageFrames?: { opacity: string; transform?: string; translate?: string }[] }).pageFrames);
    await expect.poll(frames).toBeTruthy();
    for (const { transform, translate } of (await frames())!) expect([transform, translate]).toEqual([undefined, undefined]);
    // The headline is already in its place: it does not rise after the fade.
    for (const words of [".phero h1", ".phero .enter-rise"]) {
      expect(await page.locator(words).first().evaluate((element) => element.getAnimations().map((animation) => (animation as CSSAnimation).animationName).filter((name) => name?.startsWith("enter-")))).toEqual([]);
    }
    await expect(page.locator("html")).not.toHaveAttribute("data-loading");
    await expect(screen(page)).toBeHidden();
  });

  test("the loading screen holds while a page is slow, then fades on it", async ({ page }) => {
    await openVisited(page, "/fr/");
    let release = () => {};
    const held = new Promise<void>((resolve) => { release = resolve; });
    await page.route(contactFiles, async (route) => {
      await held;
      await route.continue();
    });
    await contact(page).click();
    await expect(page.locator("html")).toHaveAttribute("data-loading", "wait");
    await expect(screen(page)).toHaveCSS("opacity", "1");
    await expect(page.locator(".loading-screen__logo")).toBeInViewport();
    // The browser's own fade must not play as well: it would bring the logo back.
    await page.evaluate(() => {
      const fades: string[] = [];
      Object.assign(window, { pageFades: fades });
      const look = () => {
        for (const animation of document.getAnimations()) {
          if ((animation as CSSAnimation).animationName === "vt-in") fades.push("vt-in");
        }
        requestAnimationFrame(look);
      };
      look();
    });
    release();
    await expect(page).toHaveURL(/\/fr\/contact\/$/);
    await expect(screen(page)).toBeHidden();
    await expect(page.locator("html")).not.toHaveAttribute("data-loading");
    await page.waitForTimeout(300);
    expect(await page.evaluate(() => (window as unknown as { pageFades: string[] }).pageFades)).toEqual([]);
    await expect(page.getByRole("heading", { level: 1 })).toBeInViewport();
  });

  test("a page that never comes gives the old one back", async ({ page }) => {
    await page.clock.install();
    await openVisited(page, "/fr/");
    await page.route(contactFiles, () => {});
    await contact(page).click();
    await expect(page.locator("html")).toHaveAttribute("data-loading", "wait");
    await page.clock.runFor(10_000);
    await expect(page.locator("html")).not.toHaveAttribute("data-loading");
    await expect(screen(page)).toBeHidden();
    await expect(page.getByRole("heading", { level: 1 })).toBeInViewport();
  });

  test("the first page of a visit opens behind the logo, the next ones do not", async ({ page }) => {
    // Watched from the first byte: the cover may be gone before a check can look.
    await page.addInitScript(() => {
      const seen: string[] = [];
      Object.assign(window, { seenLoading: seen });
      new MutationObserver(() => seen.push(document.documentElement.dataset.loading ?? "rest"))
        .observe(document, { subtree: true, attributeFilter: ["data-loading"] });
    });
    const seen = () => page.evaluate(() => (window as unknown as { seenLoading: string[] }).seenLoading);
    await page.goto("/fr/");
    await expect.poll(async () => (await seen()).at(-1)).toBe("rest");
    expect(await seen()).toContain("first");
    await expect(screen(page)).toBeHidden();
    await page.reload();
    expect(await seen()).toEqual([]);
  });
});
