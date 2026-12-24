import { afterEach, beforeEach, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, rmSync, statSync, utimesSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import sharp from "sharp";
import { buildImageVariants } from "../scripts/image-variants.mjs";

const PHOTO = "/assets/room/01.avif";
let publicDir;

const savePhoto = (background) => sharp({ create: { width: 500, height: 40, channels: 3, background } })
  .avif({ effort: 0 })
  .toFile(join(publicDir, PHOTO));
const build = (fingerprints = {}) => buildImageVariants({
  publicDir, coverImages: new Set([PHOTO]), fingerprints,
});

beforeEach(async () => {
  publicDir = mkdtempSync(join(tmpdir(), "image-variants-"));
  mkdirSync(join(publicDir, "assets/room"), { recursive: true });
  await savePhoto("#0e7c86");
});
afterEach(() => rmSync(publicDir, { recursive: true }));

test("encodes the smaller widths and the square cover of a new photo", async () => {
  const { images, generated } = await build();

  expect(generated).toBe(2);
  expect(images[PHOTO].slice(0, 2)).toEqual([500, 40]);
  expect(statSync(join(publicDir, "assets/room/01-480w.avif")).size).toBeGreaterThan(0);
  expect(statSync(join(publicDir, "assets/room/01-square-288w.avif")).size).toBeGreaterThan(0);
});

test("takes the square cover away from the top right corner, where the logo is", async () => {
  const logo = await sharp({ create: { width: 80, height: 80, channels: 3, background: "#ffffff" } }).png().toBuffer();
  const saveCover = (width, height) => sharp({ create: { width, height, channels: 3, background: "#000000" } })
    .composite([{ input: logo, left: width - 80, top: 0 }])
    .avif({ effort: 0 })
    .toFile(join(publicDir, PHOTO));

  for (const [width, height] of [[400, 300], [300, 400]]) {
    await saveCover(width, height);
    await build();
    const { channels: [red] } = await sharp(join(publicDir, "assets/room/01-square-288w.avif")).stats();
    expect(red.max).toBeLessThan(40);
  }
});

test("reuses saved variants when a fresh checkout makes the photo look newer", async () => {
  const first = await build();
  const later = new Date(Date.now() + 60_000);
  utimesSync(join(publicDir, PHOTO), later, later);

  const second = await build(first.fingerprints);

  expect(second).toEqual({ ...first, generated: 0, skipped: 2 });
});

test("encodes a replaced photo again even when its file date is older", async () => {
  const first = await build();
  await savePhoto("#f4b400");
  const earlier = new Date(0);
  utimesSync(join(publicDir, PHOTO), earlier, earlier);

  const second = await build(first.fingerprints);

  expect(second.generated).toBe(2);
  expect(second.fingerprints[PHOTO]).not.toBe(first.fingerprints[PHOTO]);
});

test("encodes only the variant that is missing", async () => {
  const first = await build();
  rmSync(join(publicDir, "assets/room/01-480w.avif"));

  expect(await build(first.fingerprints)).toMatchObject({ generated: 1, skipped: 1 });
});
