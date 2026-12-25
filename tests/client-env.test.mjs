import { describe, expect, test } from "bun:test";
import config from "../vite.config.ts";

function buildConfig(values) {
  const env = {
    VITE_GOOGLE_MAPS_API_KEY: "",
    VITE_GOOGLE_PLACE_ID: "",
    ...values,
  };
  const previous = Object.fromEntries(Object.keys(env).map((key) => [key, process.env[key]]));
  try {
    Object.assign(process.env, env);
    return config({ command: "build", mode: "test" });
  } finally {
    for (const [key, value] of Object.entries(previous)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
}

describe("Vite client credential boundary", () => {
  test("accepts a Google browser key with its place ID, or neither", () => {
    const key = `AIza${"x".repeat(35)}`;
    expect(() => buildConfig({ VITE_GOOGLE_MAPS_API_KEY: key, VITE_GOOGLE_PLACE_ID: "ChIJfixturePlaceId0001" })).not.toThrow();
    expect(() => buildConfig({ VITE_GOOGLE_MAPS_API_KEY: "", VITE_GOOGLE_PLACE_ID: "" })).not.toThrow();
  });
  test("rejects half a Google configuration and malformed values without echoing them", () => {
    const key = `AIza${"x".repeat(35)}`;
    for (const values of [
      { VITE_GOOGLE_MAPS_API_KEY: key },
      { VITE_GOOGLE_PLACE_ID: "ChIJfixturePlaceId0001" },
      { VITE_GOOGLE_MAPS_API_KEY: "sk-not-a-browser-key-fixture", VITE_GOOGLE_PLACE_ID: "ChIJfixturePlaceId0001" },
      { VITE_GOOGLE_MAPS_API_KEY: key, VITE_GOOGLE_PLACE_ID: "bad id/../x" },
    ]) {
      let message = "";
      try { buildConfig(values); } catch (error) { message = error.message; }
      expect(message).toContain("VITE_GOOGLE");
      for (const value of Object.values(values)) expect(message).not.toContain(value);
    }
  });
});
