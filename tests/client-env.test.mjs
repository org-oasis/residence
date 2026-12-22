import { describe, expect, test } from "bun:test";
import config from "../vite.config.ts";

function buildConfig(values) {
  const env = {
    VITE_SUPABASE_URL: "https://calendar.example.test",
    VITE_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_test_fixture",
    VITE_SUPABASE_ANON_KEY: "",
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
  test("rejects a secret key before it can enter browser assets", () => {
    expect(() => buildConfig({ VITE_SUPABASE_PUBLISHABLE_KEY: "sb_secret_fixture" })).toThrow("publishable");
  });
  test("rejects a legacy service-role credential", () => {
    const payload = Buffer.from(JSON.stringify({ role: "service_role" })).toString("base64url");
    expect(() => buildConfig({ VITE_SUPABASE_PUBLISHABLE_KEY: `header.${payload}.fixture` })).toThrow("publishable");
  });
  test("validates an unused fallback too, since Vite can expose it", () => {
    expect(() => buildConfig({ VITE_SUPABASE_ANON_KEY: "sb_secret_unused_fixture" })).toThrow("publishable");
  });
  test("rejects insecure non-local endpoints", () => {
    expect(() => buildConfig({ VITE_SUPABASE_URL: "http://calendar.example.test" })).toThrow("HTTPS");
  });
  test("allows a public key and a deliberately unconfigured calendar", () => {
    expect(() => buildConfig({})).not.toThrow();
    expect(() => buildConfig({ VITE_SUPABASE_URL: "", VITE_SUPABASE_PUBLISHABLE_KEY: "" })).not.toThrow();
  });
  test("allows a legacy anonymous key and local development", () => {
    const payload = Buffer.from(JSON.stringify({ role: "anon" })).toString("base64url");
    expect(() => buildConfig({ VITE_SUPABASE_PUBLISHABLE_KEY: "", VITE_SUPABASE_ANON_KEY: `header.${payload}.fixture` })).not.toThrow();
    expect(() => buildConfig({ VITE_SUPABASE_URL: "http://127.0.0.1:54321" })).not.toThrow();
  });
  test("rejects incomplete configuration and malformed credentials", () => {
    for (const values of [
      { VITE_SUPABASE_URL: "" },
      { VITE_SUPABASE_PUBLISHABLE_KEY: "" },
      { VITE_SUPABASE_PUBLISHABLE_KEY: "not-a-public-key" },
      { VITE_SUPABASE_PUBLISHABLE_KEY: "header.invalid-json.signature" },
      { VITE_SUPABASE_PUBLISHABLE_KEY: `header.${Buffer.from("null").toString("base64url")}.fixture` },
    ]) expect(() => buildConfig(values)).toThrow();
  });
  test("rejects invalid endpoint shapes without echoing their value", () => {
    for (const endpoint of ["not-a-url", "https://user:password@example.test", "https://example.test/rest/v1", "https://example.test/?token=fixture", "https://example.test/#fragment"]) {
      let message = "";
      try { buildConfig({ VITE_SUPABASE_URL: endpoint }); } catch (error) { message = error.message; }
      expect(message).toContain("VITE_SUPABASE_URL");
      expect(message).not.toContain(endpoint);
    }
  });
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
