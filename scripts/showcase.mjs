/* global document */
import { chromium } from "@playwright/test";
import { preview } from "vite";

// Capture the actual app for the README and link previews, with a stable clock.
const server = await preview({
  preview: { host: "127.0.0.1", port: 4187, strictPort: true },
});
let browser;
try {
  browser = await chromium.launch();
  const page = await browser.newPage({
    timezoneId: "America/New_York",
    viewport: { width: 1280, height: 850 },
    serviceWorkers: "block",
  });
  const eve = new Date("2026-12-24T00:00:00-05:00");
  await page.clock.install({ time: eve });
  await page.addInitScript(() => {
    let seed = 2026;
    Math.random = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };
  });
  await page.goto(server.resolvedUrls.local[0]);
  await page.evaluate(() => document.fonts.ready);
  await page.clock.pauseAt(new Date(eve.getTime() + 4500));
  const height = await page
    .locator(".village")
    .evaluate((el) => Math.ceil(el.getBoundingClientRect().bottom));
  await page.screenshot({
    type: "jpeg",
    quality: 94,
    path: "docs/public/village-preview.jpg",
    clip: { x: 0, y: 0, width: 1280, height },
  });
} finally {
  await browser?.close();
  await server.close();
}
