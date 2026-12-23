import { defineConfig } from "@playwright/test";

// Exercise the production build under the repository path, as on GitHub Pages.
const baseURL = "http://127.0.0.1:4186/christmas-fun/";
export default defineConfig({
  testDir: "./e2e",
  outputDir: "test-results/browser",
  fullyParallel: true,
  workers: process.env.CI ? 2 : 4,
  timeout: 45000,
  reporter: "list",
  use: {
    baseURL,
    timezoneId: "America/New_York",
    locale: "en-US",
    screenshot: "only-on-failure",
  },
  webServer: {
    // The tests have their own strict port, so a local preview may stay open.
    command:
      "npm run preview -- --host 127.0.0.1 --port 4186 --strictPort --bypass-lock --base /christmas-fun/",
    url: baseURL,
  },
});
