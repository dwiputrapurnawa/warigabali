import { defineConfig } from "@playwright/test";

const port = Number(process.env.WARIGA_E2E_PORT ?? 3109);
const baseURL = `http://127.0.0.1:${port}`;

export default defineConfig({
  testDir: "./src/tests",
  testMatch: "**/*.e2e.ts",
  workers: 2,
  use: {
    baseURL,
    channel: process.env.WARIGA_BROWSER_CHANNEL || undefined,
    timezoneId: "America/Los_Angeles",
  },
  webServer: process.env.WARIGA_E2E_EXTERNAL_SERVER === "1" ? undefined : {
    command: `npm run start -- --hostname 127.0.0.1 --port ${port}`,
    url: baseURL,
  },
});
