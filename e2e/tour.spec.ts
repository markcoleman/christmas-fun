import { test, expect } from "@playwright/test";

test("one visitor earns nine stars, signals the keeper and prints a keepsake", async ({
  page,
}, info) => {
  test.setTimeout(75000);
  await page.goto("./");
  await page.locator("#snowman").click();
  await page.locator(".daily").click();
  await page.locator("#unwrap").click();
  await page.locator("#unwrap").click();
  await page.locator(".office").click();
  const download = page.waitForEvent("download");
  await page.locator("#save").click();
  await download;
  await page.locator(".close").click();

  await page.getByRole("link", { name: "Storybook" }).click();
  for (let i = 0; i < 5; i++) await page.locator("#turn").click();
  await page.locator(".close").click();

  await page.locator('a[href="#lights"]').click();
  await page.getByRole("button", { name: "Level 3" }).click();
  for (const bulb of ["B1", "A3", "C3"]) {
    await page.getByRole("button", { name: new RegExp("^" + bulb) }).click();
  }
  await page.locator(".close").click();
  // A reproducible shuffle leaves a known layout. No star is injected.
  await page.evaluate(() => {
    Math.random = () => 0.999;
  });
  await page.locator('a[href="#match"]').click();
  for (let n = 0; n < 6; n++) {
    await page.locator(".deck button").nth(n).click();
    await page
      .locator(".deck button")
      .nth(n + 6)
      .click();
  }
  await page.locator(".close").click();

  await page.evaluate(() => {
    Math.random = () => 0.5;
  });
  await page.locator('a[href="#dash"]').click();
  await page.locator("#start").click();
  await expect(page.locator("#banner")).toHaveText("Special delivery!", {
    timeout: 40000,
  });
  await page.locator(".close").click();
  await expect(page.locator("#stars")).toHaveAccessibleName(/7 \/ 9/);
  await page.getByRole("link", { name: "Santa Tracker" }).click();
  await page.locator("#stops").selectOption("13");
  await page.locator("#speed").selectOption("5");
  await page.locator("#play-btn").click();
  await expect(page.locator("#next-city")).toHaveText("Journey complete");
  await page.getByRole("link", { name: "Karaoke" }).click();
  await page.getByRole("button", { name: /We Wish You/ }).click();
  await page.locator("#rate").selectOption("2");
  await page.locator("#play").click();
  await expect(page.locator("#current")).toHaveText("Bravo!", {
    timeout: 22000,
  });
  await expect(page.locator("#stars")).toHaveAccessibleName(/9 \/ 9/);
  await page.locator("#stars").click();
  await page.getByRole("link", { name: "Visit the lighthouse" }).click();
  await page.locator("#signal").click();
  await expect(page.locator("#answering")).toContainText(
    "A light flashes back",
    { timeout: 8000 },
  );
  await page
    .locator(".lighthouse")
    .screenshot({ path: info.outputPath("lighthouse.png") });
  await page.locator("#keepsake").click();
  await expect(page.getByRole("button", { name: "Starlight" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  const prize = page.waitForEvent("download");
  await page.locator("#save").click();
  await (await prize).saveAs(info.outputPath("keepsake.png"));
  await page.reload();
  await expect(page.locator("#stars")).toHaveAccessibleName(/9 \/ 9/);
  await expect(page.getByRole("button", { name: "Starlight" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
});
