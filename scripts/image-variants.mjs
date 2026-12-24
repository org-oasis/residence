import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { readFile, readdir, stat } from "node:fs/promises";
import { availableParallelism } from "node:os";
import { join, parse, relative, resolve, sep } from "node:path";
import sharp from "sharp";

const VARIANT_WIDTHS = [480, 768, 1280];
const THUMB_WIDTH = 288;
const ENCODING = { quality: 60, effort: 6 };
/** One encode fills one core; half of them leaves the computer usable. */
const PHOTOS_AT_ONCE = Math.max(1, Math.floor(availableParallelism() / 2));
const SKIP_DIRS = new Set(["WIP"]);
const VARIANT_RE = /-\d+w\.avif$/;

async function* walkAvif(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!SKIP_DIRS.has(entry.name)) yield* walkAvif(full);
    } else if (entry.name.endsWith(".avif") && !VARIANT_RE.test(entry.name)) {
      yield full;
    }
  }
}

/** Identifies a photo and the way it is encoded, whatever its file date says. */
function fingerprint(photo) {
  return createHash("sha256").update(JSON.stringify(ENCODING)).update(photo).digest("hex").slice(0, 16);
}

/**
 * Encodes the smaller copies of every photo in `publicDir/assets`.
 *
 * A copy is reused when the photo still has the fingerprint saved with it. File
 * dates cannot tell: a Git checkout gives every file a new one, in any order.
 */
export async function buildImageVariants({ publicDir, coverImages, fingerprints }) {
  const images = {};
  const current = {};
  let generated = 0;
  let skipped = 0;

  const encodePhoto = async (src) => {
    const { dir, name } = parse(src);
    const path = `/${relative(publicDir, src).split(sep).join("/")}`;
    const photo = await readFile(src);
    const { width, height } = await sharp(photo).metadata();
    current[path] = fingerprint(photo);
    const isUnchanged = fingerprints[path] === current[path];

    const encode = async (target, size) => {
      if (isUnchanged && existsSync(target)) {
        skipped++;
        return;
      }
      await sharp(photo).resize({ ...size, withoutEnlargement: true }).avif(ENCODING).toFile(target);
      generated++;
    };

    const candidates = [];
    let maxBytes = photo.length;
    // A narrower candidate must have a real smaller width and cost less than
    // the next larger one. Re-encoding a small original can increase its size.
    for (const w of [...VARIANT_WIDTHS].reverse()) {
      if (w >= width) continue;
      const target = join(dir, `${name}-${w}w.avif`);
      await encode(target, { width: w });
      const bytes = (await stat(target)).size;
      if (bytes >= maxBytes) continue;
      candidates.unshift(w);
      maxBytes = bytes;
    }

    if (coverImages.has(path)) {
      // The covers have the logo in their top right corner. They are not square,
      // so a square taken from the opposite corner leaves the logo out.
      await encode(join(dir, `${name}-square-${THUMB_WIDTH}w.avif`), { width: THUMB_WIDTH, height: THUMB_WIDTH, position: "left bottom" });
    }
    images[path] = [width, height, ...candidates];
  };

  const queue = await Array.fromAsync(walkAvif(resolve(publicDir, "assets")));
  await Promise.all(Array.from({ length: PHOTOS_AT_ONCE }, async () => {
    while (queue.length > 0) await encodePhoto(queue.shift());
  }));

  return { images, fingerprints: current, generated, skipped };
}
