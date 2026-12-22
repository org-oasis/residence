import { afterEach, describe, expect, test } from "bun:test";
import { rememberLanguage, storedLanguage } from "../src/lib/i18n";

const scope = globalThis as { window?: unknown };
const before = scope.window;

function openStorage(initial: Record<string, string> = {}) {
  const entries = new Map(Object.entries(initial));
  scope.window = {
    localStorage: {
      getItem: (key: string) => entries.get(key) ?? null,
      setItem: (key: string, value: string) => void entries.set(key, value),
    },
  };
}

afterEach(() => {
  if (before === undefined) delete scope.window;
  else scope.window = before;
});

describe("the visitor's language choice", () => {
  test("is read back after it is made", () => {
    openStorage();
    expect(storedLanguage()).toBeNull();
    rememberLanguage("ar");
    expect(storedLanguage()).toBe("ar");
  });

  test("ignores a value that is not one of ours", () => {
    openStorage({ language: "javascript:alert(1)" });
    expect(storedLanguage()).toBeNull();
  });

  test("does without storage when the browser refuses it", () => {
    scope.window = {
      get localStorage() {
        throw new Error("SecurityError");
      },
    };
    expect(() => rememberLanguage("en")).not.toThrow();
    expect(storedLanguage()).toBeNull();
  });
});
