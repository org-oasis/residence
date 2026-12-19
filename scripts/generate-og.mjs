// Validate the hand-authored menu cards and generate each apartment card
// from the existing cover photo. These assets are used for link previews.

import { statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { allApartments } from "../src/data/appData.ts";
import { TOP_MENU_PAGES } from "../src/data/navigation.ts";
import { apartmentShareImage, SHARE_CARD_HEIGHT, SHARE_CARD_WIDTH } from "../src/lib/seo.ts";

const __dirname = dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = join(__dirname, "..", "public");
const OG_DIR = join(PUBLIC_DIR, "og");

function fileStat(p) {
  try {
    return statSync(p);
  } catch {
    return null;
  }
}

const missing = [];
let ok = 0;

for (const page of TOP_MENU_PAGES) {
  const file = join(OG_DIR, `og-${page.slug}.png`);
  const stat = fileStat(file);
  if (!stat || !stat.isFile()) {
    missing.push(`og-${page.slug}.png`);
    continue;
  }
  const { format, width, height } = await sharp(file).metadata();
  if (format !== "png" || width !== SHARE_CARD_WIDTH || height !== SHARE_CARD_HEIGHT) {
    throw new Error(`og-${page.slug}.png must be a ${SHARE_CARD_WIDTH}×${SHARE_CARD_HEIGHT} PNG`);
  }
  const kb = (stat.size / 1024).toFixed(1);
  console.log(`✓ og-${page.slug}.png  ${kb} KB`);
  ok++;
}

if (missing.length) {
  console.error(
    `\n✗ Missing OG image${missing.length > 1 ? "s" : ""} in public/og/:\n  - ${missing.join("\n  - ")}\n\nTop-menu page${missing.length > 1 ? "s require" : " requires"} matching PNG file${missing.length > 1 ? "s" : ""}. Add them to public/og/ and rebuild.\n`,
  );
  process.exit(1);
}

for (const apartment of allApartments) {
  const destination = join(PUBLIC_DIR, apartmentShareImage(apartment.slug));
  await sharp(join(PUBLIC_DIR, apartment.image))
    .resize(SHARE_CARD_WIDTH, SHARE_CARD_HEIGHT, { fit: "cover" })
    .jpeg({ quality: 82, mozjpeg: true })
    .toFile(destination);
}

console.log(
  `Verified ${ok} menu cards and generated ${allApartments.length} apartment cards.`,
);
