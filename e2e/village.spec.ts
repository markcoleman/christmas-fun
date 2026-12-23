import { test, expect, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";

test.beforeEach(async ({ page }) => {
  page.on("pageerror", (error) => {
    throw error;
  });
});

test("Pip, today's gift, the next day and the Christmas countdown", async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date("2026-12-23T12:45:30-05:00"));
  await page.goto("./");
  await expect(page.locator(".clock")).toHaveAccessibleName(
    "Countdown to Christmas",
  );
  await expect(page.locator("#days")).toHaveText("01");
  await expect(page.locator("#hours")).toHaveText("11");
  await page.locator("#snowman").click();
  await expect(page.locator("#notice")).toContainText("Pip");
  await page.getByRole("link", { name: "Daily Gift" }).click();
  await page.locator("#unwrap").click();
  await expect(page.locator("#contents")).toContainText("A light left on");
  await page.reload();
  await expect(page.locator("#contents")).toBeVisible();
  await expect(page.locator("#stars")).toHaveAccessibleName(
    "My stars, 2 / 9 earned",
  );
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.clock.setFixedTime(new Date("2026-12-24T23:59:59-05:00"));
  await page.locator("#stars").click();
  await page.getByRole("link", { name: /Good tidings/ }).click();
  await expect(page.locator("#contents")).toBeHidden();
  await page.locator("#parcel").click();
  await expect(page.locator("#contents")).toContainText("Midnight dispatch");
  await page.locator("#unwrap").click();
  await page.clock.setFixedTime(new Date("2026-12-25T16:00:01-05:00"));
  await expect(page.locator("#greeting")).toBeVisible();
  await expect(page.locator(".clock")).toBeHidden();
  await page.clock.setFixedTime(new Date("2026-12-26T13:00:01-05:00"));
  await expect(page.locator("#season")).toHaveText("Until New Year");
  await expect(page.locator("#days")).toHaveText("05");
});

test("keyboard navigation, mobile menu, snow preference and history", async ({
  page,
  browserName,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./");
  // WebKit on macOS skips hyperlinks with Tab unless full keyboard access is on.
  if (browserName === "webkit") await page.locator(".skip").focus();
  else await page.keyboard.press("Tab");
  await expect(page.locator(".skip")).toBeFocused();
  await expect(page.locator("#motion")).toHaveAttribute(
    "aria-pressed",
    "false",
  );
  await page.locator("#motion").click();
  await page.reload();
  await expect(page.locator("#motion")).toHaveAttribute("aria-pressed", "true");
  await page.locator("#menu-button").click();
  await page.keyboard.press("Escape");
  await expect(page.locator("#menu-button")).toBeFocused();
  await page.locator("#menu-button").click();
  await page.getByRole("link", { name: "Storybook" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.goBack();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.goForward();
  await expect(page.getByRole("dialog")).toBeVisible();
});

test("English narration, a bookmarked page, Spanish and a full reading", async ({
  page,
}) => {
  await page.goto("./#story");
  await page.locator("#listen").click();
  await expect(page.locator("#listen")).toContainText("Pause");
  await page.keyboard.press("ArrowRight");
  await expect(page.locator("#page-count")).toContainText("2 / 6");
  await page.locator("#es").click();
  await expect(page.locator("#listen")).toBeHidden();
  await expect(page.locator(".verse")).toHaveAttribute("lang", "es");
  await page.reload();
  await expect(page.locator("#page-count")).toHaveText("2 / 6");
  await expect(page.getByRole("dialog")).toHaveAccessibleName(
    "Calle del Faro, número cero",
  );
  for (let n = 2; n < 6; n++) await page.locator("#turn").click();
  await expect(page.locator("#turn")).toHaveText("Leer de nuevo");
  await expect(page.locator("#stars")).toHaveAccessibleName(/1 \/ 9/);
  await page.locator("#turn").click();
  await page.locator("#en").click();
  await expect(page.locator("#page-count")).toHaveText("1 / 6");
});

test("a personal postcard is a local 1200×900 PNG", async ({
  page,
}, testInfo) => {
  const urls: string[] = [];
  page.on("request", (request) => urls.push(request.url()));
  await page.goto("./#card");
  for (const scene of ["Lighthouse", "Sleigh", "Fireplace", "Village"]) {
    await page.getByRole("button", { name: scene, exact: true }).click();
    await expect(page.locator("#save")).toBeEnabled();
  }
  await page.locator("#recipient").fill("Ada");
  await page.locator("#sender").fill("The elves");
  await page
    .locator("#message")
    .fill(
      "PrivateNote · May your Christmas be full of magic and tiny surprises!",
    );
  const downloading = page.waitForEvent("download");
  await page.locator("#save").click();
  const image = await downloading;
  expect(image.suggestedFilename()).toBe("north-pole-2026.png");
  const path = testInfo.outputPath("postcard.png");
  await image.saveAs(path);
  const png = await readFile(path);
  expect(png.toString("ascii", 1, 4)).toBe("PNG");
  expect([png.readUint32BE(16), png.readUint32BE(20)]).toEqual([1200, 900]);
  expect(png.length).toBeGreaterThan(100000);
  expect(urls.some((url) => url.includes("PrivateNote"))).toBeFalsy();
  expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toContain(
    "PrivateNote",
  );
  await expect(page.locator("#stars")).toHaveAccessibleName(/1 \/ 9/);
});

test("a stamp survives keyboard edits, drag, undo, export and reopening", async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("./#card");
  await page.locator("#recipient").fill("Pip");
  await page.locator("#edit-stamp").click();
  const cells = page.locator(".drawing button");
  await expect(cells.first()).toBeFocused();
  await page.locator("#clear").click();
  await page.locator("#undo").click();
  await expect(page.locator("#apply")).toHaveText("Use stamp");
  await page.getByRole("button", { name: "Plum" }).click();
  await cells.first().focus();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Space");
  await expect(cells.nth(1)).toHaveAccessibleName("B1, Plum");
  await page.getByRole("button", { name: "Ice" }).click();
  const box = (await page.locator(".drawing").boundingBox())!;
  await page.mouse.move(box.x + 18, box.y + box.height - 18);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width - 18, box.y + box.height - 18, {
    steps: 16,
  });
  await page.mouse.up();
  await expect(cells.last()).toHaveAccessibleName("I9, Ice");
  await page
    .locator(".stamp-editor")
    .screenshot({ path: info.outputPath("stamp.png") });
  await page.locator("#apply").click();
  await expect(page.locator("#recipient")).toHaveValue("Pip");
  const pending = page.waitForEvent("download");
  await page.locator("#save").click();
  const card = await pending;
  await card.saveAs(info.outputPath("stamped.png"));
  await page.reload();
  await expect(page.locator("#recipient")).toHaveValue("");
  await expect(page.locator("#save")).toBeEnabled();
  const pixel = await page
    .locator("#card-preview")
    .evaluate((canvas) =>
      Array.from(
        (canvas as HTMLCanvasElement)
          .getContext("2d")!
          .getImageData(1072, 783, 1, 1).data,
      ),
    );
  expect(pixel).toEqual([146, 74, 194, 255]);
  await page.locator("#edit-stamp").click();
  await expect(cells.nth(1)).toHaveAccessibleName("B1, Plum");
});

test("all six Tree Lights puzzles are solvable with keyboard hints", async ({
  page,
}) => {
  await page.goto("./#lights");
  for (let level = 1; level <= 6; level++) {
    await expect(page.locator("#level")).toHaveText("Level " + level + " / 6");
    for (let move = 0; move < level; move++) {
      await page.locator("#hint").click();
      await expect(page.locator(".suggest")).toBeFocused();
      await page.keyboard.press("Enter");
    }
    await expect(page.locator(".bulbs button[aria-pressed=true]")).toHaveCount(
      9,
    );
    await expect(page.locator("#next")).toBeFocused();
    if (level < 6) await page.keyboard.press("Enter");
  }
  await expect(page.locator(".tip")).toContainText("Final level complete");
  await expect(page.locator("#stars")).toHaveAccessibleName(/1 \/ 9/);
  await page.reload();
  await expect(
    page.locator(".levels button[aria-label*=completed]"),
  ).toHaveCount(6);
});

test("Gift Match hides mismatches and records a completed board", async ({
  page,
}) => {
  await page.goto("./#match");
  const cards = page.locator(".deck button");
  await page.locator("#difficulty").click();
  await expect(cards).toHaveCount(16);
  await page.locator("#difficulty").click();
  await expect(cards).toHaveCount(12);
  // Play by reading the revealed names, exactly as a screen reader can.
  const pairs = new Map<string, number[]>();
  for (let i = 0; i < 12; i++) {
    await cards.nth(i).click();
    const name = (await cards.nth(i).getAttribute("aria-label"))!.split(
      ", ",
    )[1];
    if (!pairs.has(name)) pairs.set(name, []);
    pairs.get(name)!.push(i);
    if (i % 2 && (await cards.nth(i).isEnabled())) {
      await expect(cards.nth(i)).toHaveAttribute("aria-pressed", "false");
    }
  }
  for (const [a, b] of pairs.values()) {
    if (await cards.nth(a).isEnabled()) {
      await cards.nth(a).click();
      await cards.nth(b).click();
    }
  }
  await expect(page.locator("#pairs")).toHaveText("6 / 6 pairs");
  await expect(page.locator("#record")).toHaveText(/Best · \d+/);
  await expect(page.locator("#stars")).toHaveAccessibleName(/1 \/ 9/);
});

test("Sleigh Dash pauses, resumes and saves a complete run", async ({
  page,
}) => {
  // A known stream puts the prizes in the middle lane.
  await page.addInitScript(() => {
    Math.random = () => 0.5;
  });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.clock.install();
  await page.goto("./#dash");
  await page.locator("#start").click();
  await page.keyboard.press("ArrowUp");
  await page.keyboard.press("2");
  await page.keyboard.press("Space");
  await expect(page.locator("#banner")).toHaveText("Paused");
  await page.clock.runFor(2400);
  await expect(page.locator("#time")).toHaveText("30s");
  await page.keyboard.press("Space");
  await page.clock.runFor(31000);
  await expect(page.locator("#banner")).toHaveText("Special delivery!");
  await expect(page.locator("#stars")).toHaveAccessibleName(/1 \/ 9/);
  const best = await page.locator("#best").textContent();
  await page.reload();
  await expect(page.locator("#best")).toHaveText(best!);
});

async function startCarol(page: Page) {
  await page.goto("karaoke.html");
  await page.getByRole("button", { name: /We Wish You/ }).click();
  await page.locator("#rate").selectOption("2");
}
test("word challenge plays the real audio, pauses for words and scores", async ({
  page,
}) => {
  await startCarol(page);
  await page.locator("#quiz").click();
  await page.locator("#play").click();
  const answer = page.locator("#answer");
  await expect(answer).toBeVisible({ timeout: 10000 });
  await expect(page.locator("#current")).toContainText("_____");
  await expect(page.locator("audio")).toHaveJSProperty("paused", true);
  await answer.fill(" christmas ");
  await answer.press("Enter");
  await expect(page.locator("#points")).toHaveText("10 pts");
  await expect(answer).toBeVisible();
  await answer.fill("presents");
  await answer.press("Enter");
  await expect(page.locator("#feedback")).toContainText("kin");
  await page.locator("#skip").click();
  await expect(page.locator("#current")).toHaveText("1 / 3 correct", {
    timeout: 10000,
  });
  await expect(page.locator("#after")).toHaveText("33% accuracy");
  await expect(page.locator("#stars")).toHaveAccessibleName(/1 \/ 9/);
});

test("the tracker follows UTC, replays, seeks, finishes and returns to the clock", async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date("2026-12-24T20:01:00Z"));
  await page.goto("santa-tracker.html");
  await expect(page.locator("#status")).toHaveText("In flight");
  const city = await page.locator("#city").textContent();
  expect(city).not.toBe("North Pole");
  await page.locator("#play-btn").click();
  await expect(page.locator("#city")).toHaveText("North Pole");
  await page.locator("#play-btn").click();
  await page.locator("#speed").selectOption("5");
  await page.locator("#stops").selectOption("13");
  await page.locator("#play-btn").click();
  await expect(page.locator("#status")).toHaveText("Back home");
  await expect(page.locator("#next-city")).toHaveText("Journey complete");
  await expect(page.locator("#stars")).toHaveAccessibleName(/1 \/ 9/);
  await page.locator("#sync").click();
  await expect(page.locator("#city")).toHaveText(city!);
});

test("offline visit includes story, map, carols and partial audio responses", async ({
  page,
  context,
}) => {
  await page.goto("./");
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await expect(page.locator("#offline")).toBeVisible();
  await context.setOffline(true);
  await page.reload();
  await page.locator(".pin.daily").click();
  await page.locator("#unwrap").click();
  await page.goto("santa-tracker.html");
  await expect(
    page.locator(".leaflet-overlay-pane path").first(),
  ).toBeAttached();
  await startCarol(page);
  const partial = await page.locator("audio").evaluate(async (audio) => {
    const data = await fetch((audio as HTMLAudioElement).src, {
      headers: { Range: "bytes=10-99" },
    });
    return [
      data.status,
      data.headers.get("content-range"),
      (await data.arrayBuffer()).byteLength,
    ];
  });
  expect(partial).toEqual([206, expect.stringMatching(/^bytes 10-99\//), 90]);
  await page.locator("#play").click();
  await expect(page.locator("#current")).toHaveText(/We wish you/);
  await page.locator("#play").click();
  await page.goto("./#story");
  await page.locator("#listen").click();
  await expect(page.locator("#listen")).toContainText("Pause");
  await expect(page.locator("#stars")).toHaveAccessibleName(/1 \/ 9/);
});
