import { describe, expect, test } from "bun:test";
import type { ShouldRevalidateFunctionArgs } from "react-router";

import routes from "../src/routes.ts";
import { shouldRevalidate } from "../src/lib/revalidate.ts";

type Entry = { file: string; children?: Entry[] };

const filesOf = (entries: Entry[]): string[] => entries.flatMap(({ file, children }) => [file, ...filesOf(children ?? [])]);
const sourceOf = (file: string) => Bun.file(new URL(`../src/${file}`, import.meta.url)).text();

/** The router's own answer on this static site is always "no" when only the language changes. */
const move = (currentParams: Record<string, string>, nextParams: Record<string, string>) =>
  shouldRevalidate({ currentParams, nextParams, defaultShouldRevalidate: false } as unknown as ShouldRevalidateFunctionArgs);

describe("page data after a navigation", () => {
  test("another language needs the data again", () => {
    expect(move({ lang: "fr" }, { lang: "ar" })).toBe(true);
    expect(move({ lang: "en", slug: "a" }, { lang: "ar", slug: "a" })).toBe(true);
  });

  test("another article or another page of the blog needs the data again", () => {
    expect(move({ lang: "fr", slug: "a" }, { lang: "fr", slug: "b" })).toBe(true);
    expect(move({ lang: "fr", page: "2" }, { lang: "fr", page: "3" })).toBe(true);
  });

  test("a move inside the same page keeps its data", () => {
    expect(move({ lang: "fr", slug: "a" }, { lang: "fr", slug: "a" })).toBe(false);
  });

  test("every page with a loader uses this rule", async () => {
    const files = [...new Set(filesOf(routes as Entry[]))];
    const sources = await Promise.all(files.map(async (file) => ({ file, source: await sourceOf(file) })));
    const withLoader = sources.filter(({ source }) => /export (async )?function loader\b/.test(source));
    expect(withLoader.length).toBeGreaterThan(0);
    const missing = withLoader.filter(({ source }) => !source.includes('export { shouldRevalidate } from "@/lib/revalidate";'));
    expect(missing.map(({ file }) => file)).toEqual([]);
  });
});
