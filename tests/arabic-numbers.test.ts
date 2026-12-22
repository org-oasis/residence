import { expect, test } from "bun:test";
import { ar } from "../src/locales/ar";

/** Every string of a dictionary, wherever it is nested. */
function strings(value: unknown): string[] {
  if (typeof value === "string") return [value];
  return value && typeof value === "object" ? Object.values(value).flatMap(strings) : [];
}

// Digit groups split by plain spaces are laid out right to left, one by one:
// a phone number would read backwards. An isolate keeps it in its own order.
test("no Arabic text holds a spaced number outside a left-to-right isolate", () => {
  const loose = strings(ar).filter((text) => /\d \d/.test(text.replace(/\u2066.*?\u2069/gu, "")));
  expect(loose).toEqual([]);
});

// Prices and phone numbers are written with Latin digits in Algeria. Eastern
// digits beside "N°" were also laid out backwards: "٧°N".
test("no Arabic text uses Eastern digits, and an apartment is named by its number", () => {
  expect(strings(ar).filter((text) => /[\u0660-\u0669\u06f0-\u06f9]/u.test(text))).toEqual([]);
  expect(ar.apartmentNumber).toEqual({ label: "شقة رقم {id}", number: "رقم {id}" });
});
