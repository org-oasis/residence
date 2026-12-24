import { Glob } from "bun";
import { describe, expect, test } from "bun:test";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = join(import.meta.dir, "..");
const read = (path: string) => readFileSync(join(ROOT, path), "utf8");

const FONT_URL = /\/fonts\/[\w-]+\.woff2/g;
const files = readdirSync(join(ROOT, "public/fonts")).filter((file) => file.endsWith(".woff2")).map((file) => `/fonts/${file}`).sort();
/** Without the comments, which name files to explain how they were made. */
const rules = read("src/fonts.css").replace(/\/\*[\s\S]*?\*\//g, "");
const declared = [...new Set(rules.match(FONT_URL))].sort();

describe("fonts", () => {
  test("every declared file exists, and no file is left unused", () => {
    expect(declared).toEqual(files);
  });

  test("a page only preloads files that a face uses", () => {
    const preloaded = [...new Set(read("src/root.tsx").match(FONT_URL))];
    expect(preloaded.length).toBeGreaterThan(0);
    for (const file of preloaded) expect(declared).toContain(file);
  });

  test("titles are in Barlow Condensed and text in Barlow, each with an Arabic face behind it", () => {
    const css = read("src/index.css");
    expect(css).toContain('--font-display: "Barlow Condensed", "Traditional Arabic Title", "Oasis Naskh Title",');
    expect(css).toContain('--font-body: "Barlow", "Traditional Arabic Text", "Oasis Naskh",');
  });

  test("every Arabic letter of the site is in the range of the Arabic faces", () => {
    const range = rules.match(/font-family: "Oasis Naskh";[\s\S]*?unicode-range: ([^;]+);/)?.[1] ?? "";
    const spans = range.split(", ").map((span) => span.replace("U+", "").split("-").map((hex) => Number.parseInt(hex, 16)));
    const isCovered = (letter: string) => spans.some(([from, to = from]) => letter.codePointAt(0)! >= from! && letter.codePointAt(0)! <= to!);

    const pages = ["src/content/blog/*/ar.md", "src/locales/*.ts", "src/data/*.ts"].flatMap((pattern) => [...new Glob(pattern).scanSync(ROOT)]);
    expect(pages.length).toBeGreaterThan(100);
    const letters = new Set(pages.flatMap((page) => read(page).match(/[\u0600-\u08ff\ufb50-\ufeff]/g) ?? []));
    expect([...letters].filter((letter) => !isCovered(letter))).toEqual([]);
  });
});

describe("the logo in the bar", () => {
  test("is a vector without a ground, whose palm and name take the colour around it", () => {
    const logo = read("public/assets/logo.svg");
    const component = read("src/components/Logo.tsx");
    expect(logo).toContain('viewBox="0 0 558 217"');
    expect(component).toContain('"0 0 558 217"');
    expect(component).toContain("/assets/logo.svg#logo");
    expect(logo).toContain('id="logo"');
    expect(logo).toContain('fill="currentColor"');
    expect(logo).not.toContain("<rect");
  });
});
