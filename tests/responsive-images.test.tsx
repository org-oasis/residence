import { describe, expect, test } from "bun:test";
import { stat } from "node:fs/promises";
import { renderToStaticMarkup } from "react-dom/server";
import sharp from "sharp";
import { ResponsiveImage } from "../src/components/ResponsiveImage";
import { thumbOf } from "../src/components/kit/apartment";
import { allApartments } from "../src/data/appData";

describe("apartment image delivery", () => {
  test("srcset describes the jacuzzi photo's actual renditions", async () => {
    const source = "/assets/3-F2/01.avif";
    const html = renderToStaticMarkup(<ResponsiveImage src={source} alt="Jacuzzi" sizes="90vw" />);
    expect(html).toContain('width="1440"');
    expect(html).toContain('height="1920"');
    const set = html.match(/srcSet="([^"]+)"/)?.[1];
    expect(set).toBeDefined();
    const originalBytes = (await stat(`public${source}`)).size;
    for (const candidate of set!.split(", ")) {
      const [path, descriptor] = candidate.split(" ");
      expect((await sharp(`public${path}`).metadata()).width).toEqual(Number.parseInt(descriptor, 10));
      expect((await stat(`public${path}`)).size).toBeLessThanOrEqual(originalBytes);
    }
  });

  test("unmanaged or small images do not acquire missing variants", () => {
    const src = "/assets/COMMON/01-background.avif";
    expect(renderToStaticMarkup(<ResponsiveImage src={src} alt="Beach" sizes="100vw" />)).not.toContain("srcSet=");
  });

  test("square thumbnails use smaller files at sufficient resolution", async () => {
    for (const { image } of allApartments) {
      const thumbnail = `public${thumbOf(image)}`;
      const former = `public${image.replace(/\.avif$/, "-480w.avif")}`;
      const { width, height } = await sharp(thumbnail).metadata();
      expect([width, height]).toEqual([288, 288]);
      expect((await stat(thumbnail)).size).toBeLessThan((await stat(former)).size);
    }
  });
});
