import { expect, test } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = join(import.meta.dir, "..");

// The generator dates each page by the last commit of its sources. A renamed
// file would not fail there: the page would only keep an old date for good.
test("every source file the sitemap dates pages by exists", () => {
  const script = readFileSync(join(ROOT, "scripts/generate-sitemap.mjs"), "utf8");
  const sources = [...script.matchAll(/"(src\/(?:pages|components|data|lib)\/[^"]+\.tsx?)"/g)].map((match) => match[1]);
  expect(sources.length).toBeGreaterThan(10);
  expect(sources.filter((path) => !existsSync(join(ROOT, path)))).toEqual([]);
});
