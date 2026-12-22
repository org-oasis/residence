import { expect, test } from "bun:test";
import { formatEuro } from "../src/components/home/format";

test("euros are written the way each language writes them", () => {
  expect(formatEuro("fr", 18)).toBe("18\u00a0€");
  expect(formatEuro("ar", 18)).toBe("18\u00a0€");
  expect(formatEuro("en", 1200)).toBe("€1,200");
});
