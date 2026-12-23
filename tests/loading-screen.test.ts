import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { FIRST_LOAD_SCRIPT, LOADING } from "../src/lib/loading-screen";

const read = (file: string) => readFileSync(join(import.meta.dir, "../src", file), "utf8");
const css = read("loading-screen.css");

describe("loading screen", () => {
  test("the script and the stylesheet keep the same clock", () => {
    expect(css).toContain(`--loading-wait: ${LOADING.wait}ms;`);
    expect(css).toContain(`--loading-fade: ${LOADING.fade}ms;`);
  });

  test("the script in <head> is valid and carries the limits of the first page", () => {
    expect(() => new Function(FIRST_LOAD_SCRIPT)).not.toThrow();
    expect(FIRST_LOAD_SCRIPT).toContain(`first>${LOADING.firstMax - LOADING.firstMin}`);
    expect(FIRST_LOAD_SCRIPT).not.toContain("</");
  });

  test("it only fades, and so does the change of page: nothing slides", () => {
    expect(css).not.toMatch(/translate|scale|transform/);
    expect(read("motion.css")).toContain("@keyframes vt-in { from { opacity: 0; } }");
  });
});
