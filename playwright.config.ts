import { defineConfig } from "@playwright/test";
const baseURL = process.env.PORTFOLIO_TEST_URL ?? "http://127.0.0.1:3250";
export default defineConfig({
  testDir: "./tests/e2e",
  workers: 1,
  timeout: 60000,
  expect: { timeout: 8000 },
  use: { baseURL, trace: "retain-on-failure" },
  projects: [
    {
      name: "chromium",
      use: {
        browserName: "chromium",
        channel: "chrome",
        viewport: { width: 1440, height: 900 },
        launchOptions: { args: ["--enable-unsafe-swiftshader"] },
      },
    },
    {
      name: "webkit-mobile",
      use: {
        browserName: "webkit",
        viewport: { width: 390, height: 844 },
        isMobile: true,
        hasTouch: true,
        deviceScaleFactor: 2,
      },
    },
  ],
  webServer: process.env.PORTFOLIO_TEST_URL
    ? undefined
    : {
        command: "npm run start -- -H 127.0.0.1 -p 3250",
        url: baseURL,
        reuseExistingServer: !process.env.CI,
      },
});
