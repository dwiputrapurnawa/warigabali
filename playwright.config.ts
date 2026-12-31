import { defineConfig } from "@playwright/test";

const baseURL = "http://127.0.0.1:3109";

export default defineConfig({
  testDir: "./src/tests",
  testMatch: "**/*.e2e.ts",
  workers: 2,
  use: {
    baseURL,
    channel: process.env.WARIGA_BROWSER_CHANNEL || undefined,
    timezoneId: "America/Los_Angeles",
  },
  webServer: {
    command: "npm run start -- --hostname 127.0.0.1 --port 3109",
    url: baseURL,
  },
});
