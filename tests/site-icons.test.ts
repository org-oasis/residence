import { describe, expect, test } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";

const PUBLIC = join(import.meta.dir, "../public");
const root = readFileSync(join(import.meta.dir, "../src/root.tsx"), "utf8");
const manifest = JSON.parse(readFileSync(join(PUBLIC, "manifest.json"), "utf8"));

// Google Search and iPhones do not take an AVIF icon.
describe("site icons", () => {
  test("the page links a favicon and a PNG touch icon that exist", async () => {
    for (const href of ["/favicon.ico", "/icon-192.png", "/apple-touch-icon.png"]) {
      expect(root).toContain(`href="${href}"`);
      expect(existsSync(join(PUBLIC, href))).toBe(true);
    }
    const { width, height, format } = await sharp(join(PUBLIC, "apple-touch-icon.png")).metadata();
    expect([width, height, format]).toEqual([180, 180, "png"]);
  });

  test("each icon of the manifest has the size it declares", async () => {
    expect(manifest.icons.map((icon: { sizes: string }) => icon.sizes)).toEqual(["192x192", "512x512"]);
    for (const { src, sizes, type } of manifest.icons) {
      const { width, height, format } = await sharp(join(PUBLIC, src)).metadata();
      expect(`${width}x${height}`).toBe(sizes);
      expect(type).toBe(`image/${format}`);
    }
  });

  test("the installed app wears the site's palm colour", () => {
    expect(manifest.theme_color).toBe("#125665");
  });
});
