import process from "node:process";
import { fileURLToPath } from "node:url";
import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  testMatch: "**/*.e2e.ts",
  forbidOnly: !!process.env.CI,
  retries: 0,
  // Every test opens its own page on a read-only static server.
  fullyParallel: true,
  workers: 4,
  use: {
    baseURL: "http://127.0.0.1:43128",
    browserName: "chromium",
    serviceWorkers: "block",
    reducedMotion: "reduce",
    actionTimeout: 7_500,
    timezoneId: "Africa/Algiers",
    launchOptions: {
      executablePath: process.env.E2E_CHROMIUM_EXECUTABLE,
      env: { ...process.env, FONTCONFIG_FILE: fileURLToPath(new URL("tests/e2e/fonts.conf", import.meta.url)) },
    },
  },
  webServer: {
    command: "node tests/e2e/static-server.mjs",
    url: "http://127.0.0.1:43128/fr/",
    reuseExistingServer: false,
    timeout: 10_000,
  },
});
