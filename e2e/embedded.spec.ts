import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";

test("the sandboxed MCP App initializes and accepts a host tool result", async ({
  page,
}) => {
  const app = await readFile("dist/src/tree-lights.html", "utf8");
  await page.setContent(
    '<iframe sandbox="allow-scripts" title="Embedded tree" width="315" height="435"></iframe>',
  );
  const requests: string[] = [];
  page.on("request", (r) => requests.push(r.url()));
  await page.evaluate((html) => {
    const frame = document.querySelector("iframe")!;
    window.addEventListener("message", (event) => {
      if (event.source !== frame.contentWindow) return;
      const { id, method, params } = event.data;
      if (method === "ui/initialize") {
        frame.contentWindow!.postMessage(
          {
            jsonrpc: "2.0",
            id,
            result: {
              protocolVersion: params.protocolVersion,
              hostInfo: { name: "Test host", version: "1.0.0" },
              hostCapabilities: {},
              hostContext: { theme: "dark", displayMode: "inline" },
            },
          },
          "*",
        );
      }
      if (method === "ui/notifications/initialized") {
        frame.contentWindow!.postMessage(
          {
            jsonrpc: "2.0",
            method: "ui/notifications/tool-result",
            params: {
              content: [{ type: "text", text: "Try C3 next." }],
              structuredContent: { level: 2, moves: ["A1"], hint: "C3" },
            },
          },
          "*",
        );
      }
    });
    frame.srcdoc = html;
  }, app);
  const frame = page.frameLocator("iframe");
  await expect(frame.locator("#status")).toHaveText("Try C3 next.");
  await frame.getByRole("button", { name: "C3" }).click();
  await expect(frame.locator("#status")).toHaveText("Every bulb is lit!");
  await frame.locator("#next").click();
  await expect(frame.locator("#status")).toContainText("Level 3");
  expect(requests).toEqual([]);
});
