// Cuts every link-preview card from a photograph of the site: the two general
// cards carry the logo, each apartment and each article shows its own photo.
// The cards are build output (public/og/ is git-ignored).

import { mkdir } from "node:fs/promises";
import { join, resolve } from "node:path";
import sharp from "sharp";
import { allApartments, siteConfig } from "../src/data/appData.ts";
import { BLOG_ARTICLES } from "../src/lib/blog-data.generated.ts";
import {
  APARTMENTS_CARD,
  apartmentShareImage,
  HOME_CARD,
  photoShareImage,
  SHARE_CARD_HEIGHT,
  SHARE_CARD_WIDTH,
} from "../src/lib/seo.ts";

const PUBLIC_DIR = resolve(import.meta.dirname, "../public");
const LOGO_SIZE = 210;
const LOGO_MARGIN = 40;
const LOGO_RADIUS = 28;

/** The logo on its own cream tile, with rounded corners. */
async function logoTile() {
  const mask = `<svg width="${LOGO_SIZE}" height="${LOGO_SIZE}"><rect width="100%" height="100%" rx="${LOGO_RADIUS}"/></svg>`;
  return sharp(join(PUBLIC_DIR, siteConfig.logoOnly))
    .resize(LOGO_SIZE, LOGO_SIZE)
    .composite([{ input: Buffer.from(mask), blend: "dest-in" }])
    .png()
    .toBuffer();
}

function writeCard(photo, card, overlays = []) {
  return sharp(join(PUBLIC_DIR, photo))
    .resize(SHARE_CARD_WIDTH, SHARE_CARD_HEIGHT, { fit: "cover" })
    .composite(overlays)
    .jpeg({ quality: 82, mozjpeg: true })
    .toFile(join(PUBLIC_DIR, card));
}

await mkdir(join(PUBLIC_DIR, "og"), { recursive: true });

const logo = {
  input: await logoTile(),
  left: LOGO_MARGIN,
  top: SHARE_CARD_HEIGHT - LOGO_SIZE - LOGO_MARGIN,
};
const articlePhotos = [...new Set(BLOG_ARTICLES.map(({ heroImage }) => heroImage).filter(Boolean))];

await Promise.all([
  writeCard("/assets/COMMON/05.avif", HOME_CARD, [logo]),
  writeCard("/assets/1-STUDIO/01.avif", APARTMENTS_CARD, [logo]),
  ...allApartments.map(({ image, slug }) => writeCard(image, apartmentShareImage(slug))),
  ...articlePhotos.map((photo) => writeCard(photo, photoShareImage(photo))),
]);

console.log(`Generated ${2 + allApartments.length + articlePhotos.length} link-preview cards.`);
