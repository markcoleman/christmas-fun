import AxeBuilder from "@axe-core/playwright";
import { test, expect } from "@playwright/test";

const destinations = [
  "./",
  "./#gift",
  "./#story",
  "./#card",
  "./#lights",
  "./#match",
  "./#dash",
  "santa-tracker.html",
  "karaoke.html",
];
async function audit(page: import("@playwright/test").Page) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(
    violations.map(({ id, nodes }) => ({
      id,
      failures: nodes.map((n) => [n.target, n.failureSummary]),
    })),
  ).toEqual([]);
}
for (const path of destinations) {
  test("accessible controls on " + path, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(path);
    await page.evaluate(() => document.fonts.ready);
    if (path === "karaoke.html")
      await page.getByRole("button", { name: /We Wish You/ }).click();
    await audit(page);
    if (path === "./#card") {
      await page.locator("#edit-stamp").click();
      await audit(page);
    }
    if (path === "./") {
      await page.locator("#stars").click();
      await audit(page);
    }
  });
}

for (const width of [320, 390, 620, 768, 960, 1280, 1920]) {
  test("no clipped content at " + width + "px", async ({ page }) => {
    await page.setViewportSize({ width, height: width <= 320 ? 568 : 850 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    const check = async () => {
      await page.evaluate(() => document.fonts.ready);
      const overflow = await page
        .locator(
          "html, dialog, .panel-content, .toolbar, .station, .singer, .songs, .stage, .row, .score-strip, .section-heading, .caption",
        )
        .evaluateAll((nodes) =>
          nodes
            .filter(
              (el) => el.clientWidth > 0 && el.scrollWidth > el.clientWidth + 2,
            )
            .map((el) => [
              el.tagName,
              el.className,
              el.scrollWidth,
              el.clientWidth,
            ]),
        );
      expect.soft(overflow, page.url()).toEqual([]);
    };
    for (const path of destinations) {
      await page.goto(path);
      await check();
      if (path === "./") {
        await page.locator("#stars").click();
        await check();
        await page.locator(".close").click();
      }
      if (path === "./#card") {
        await page.locator("#edit-stamp").click();
        await check();
      }
      if (path === "karaoke.html") {
        await page.getByRole("button", { name: /We Wish You/ }).click();
        await page.locator("#quiz").click();
        await check();
      }
    }
  });
}

for (const lang of ["en", "es"]) {
  test(
    "the route puzzle keeps zero and rejects null in " + lang,
    async ({ page }, info) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      if (lang === "es")
        await page.setViewportSize({ width: 320, height: 568 });
      await page.goto("./#story");
      await page.locator("#" + lang).click();
      for (let n = 0; n < 5; n++) await page.locator("#turn").click();
      await page.locator("#debug-route").click();
      await expect(page.locator("#notice")).toBeHidden();
      await expect(page.locator(".route-puzzle")).toHaveAttribute("lang", lang);
      await expect(page.locator(".stops .included")).toHaveCount(9);
      await page.getByRole("button", { name: "n >= 0" }).click();
      await expect(page.locator(".reply")).toContainText("null");
      await expect(page.locator(".stops .included")).toHaveCount(11);
      await page.getByRole("button", { name: "n !== null" }).click();
      await expect(page.locator(".stops .included")).toHaveCount(10);
      await expect(page.locator(".stops .included").first()).toHaveText("0");
      await expect(page.locator(".reply.correct")).toContainText(
        lang === "es" ? "10 de 10" : "10 of 10",
      );
      await page
        .locator("dialog")
        .screenshot({ path: info.outputPath("route.png") });
      await audit(page);
      await page.locator(".return").click();
      await expect(page.locator(".verse")).toHaveAttribute("lang", lang);
      await expect(page.locator("#debug-route")).toBeFocused();
    },
  );
}
