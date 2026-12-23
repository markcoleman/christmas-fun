import { test, expect } from "@playwright/test";

test.describe("touch controls", () => {
  test.use({ hasTouch: true, viewport: { width: 375, height: 812 } });
  test("finger taps steer the sleigh and paint the postcard", async ({
    page,
  }) => {
    await page.goto("./");
    await page.getByRole("button", { name: "Make a wish on the moon" }).tap();
    await expect(page.locator("#notice")).toContainText("Pip caught your wish");
    await page.locator("#snowman").tap();
    await expect(page.locator("#notice")).toContainText("Pip");
    await page.locator(".pin.arcade").tap();
    await page.locator('a[href="#dash"]').tap();
    await page.locator("#start").tap();
    const run = page.locator("#run");
    await run.tap({ position: { x: 75, y: 22 } });
    await expect(run).toHaveAccessibleName(/Lane 1/);
    const height = (await run.boundingBox())!.height;
    await run.tap({ position: { x: 75, y: height - 20 } });
    await expect(run).toHaveAccessibleName(/Lane 3/);
    await page.locator("#start").tap();
    await expect(page.locator("#banner")).toHaveText("Paused");
    await page.locator(".close").tap();
    await page.locator(".office").tap();
    await page.locator("#edit-stamp").tap();
    await page.getByRole("button", { name: "Pine" }).tap();
    await page.locator(".drawing button").first().tap();
    await page.locator("#apply").tap();
    await expect(page.locator("#save")).toBeEnabled();
    await page.locator("#edit-stamp").tap();
    await expect(page.locator(".drawing button").first()).toHaveAccessibleName(
      "A1, Pine",
    );
    await page.locator("#cancel").tap();
    await page.locator(".close").tap();
    await page.locator("#menu-button").tap();
    await page.getByRole("link", { name: "Karaoke" }).tap();
    await expect(page.locator(".album")).toHaveCount(4);
  });
});

declare global {
  interface Window {
    observedAudio: HTMLMediaElement[];
  }
}

test("the village theme yields to the narrator and returns when the book closes", async ({
  page,
}) => {
  // Observe real playback and seeks, including Audio elements outside the DOM.
  await page.addInitScript(() => {
    window.observedAudio = [];
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      if (!window.observedAudio.includes(this)) window.observedAudio.push(this);
      return play.call(this);
    };
  });
  const playing = () =>
    page.evaluate(() =>
      window.observedAudio
        .filter((el) => !el.paused && el.currentTime > 0)
        .map((el) => el.src.split("/").pop()!.split("-")[0]),
    );
  await page.goto("./");
  expect(await playing()).toEqual([]);
  await page.locator("#sound").click();
  await expect.poll(playing).toEqual(["north"]);
  await page.getByRole("link", { name: "Storybook" }).click();
  await page.locator("#turn").click();
  await page.locator("#turn").click();
  await page.locator("#listen").click();
  await expect.poll(playing).toEqual(["lighthouse"]);
  await expect
    .poll(() => page.evaluate(() => window.observedAudio[1].currentTime))
    .toBeGreaterThan(33);
  await expect(page.locator("#page-count")).toHaveText("3 / 6");
  await page.locator("#turn").click();
  await expect
    .poll(() => page.evaluate(() => window.observedAudio[1].currentTime))
    .toBeGreaterThan(51);
  await page.locator(".close").click();
  await expect.poll(playing).toEqual(["north"]);
  await page.locator("#sound").click();
  await expect.poll(playing).toEqual([]);
});

test("each instrumental plays, mutes and restarts on its own first line", async ({
  page,
}) => {
  await page.goto("karaoke.html");
  const audio = page.locator("audio");
  for (const [song, first] of [
    ["Jingle Bells", "Dashing through"],
    ["Silent Night", "Silent night"],
    ["Deck the Halls", "Deck the halls"],
    ["We Wish You", "We wish you"],
  ]) {
    await page.getByRole("button", { name: new RegExp(song) }).click();
    await expect(page.locator("#after")).toContainText(first);
    await page.locator("#play").click();
    await expect
      .poll(() => audio.evaluate((el) => (el as HTMLAudioElement).currentTime))
      .toBeGreaterThan(0.1);
    await page.locator("#track-mute").click();
    await expect(audio).toHaveJSProperty("muted", true);
    await page.locator("#sound").click();
    await expect(audio).toHaveJSProperty("muted", false);
    await page.locator("#play").click();
    await expect(audio).toHaveJSProperty("paused", true);
    await page.locator("#reset").click();
    await expect(audio).toHaveJSProperty("currentTime", 0);
    await page.locator("#back").click();
  }
});
