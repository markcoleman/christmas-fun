import { build } from "vite";
import { readFile, writeFile } from "node:fs/promises";

// Inline the app SDK and game rules so the MCP resource works in an offline iframe.
const [{ output }] = await build({
  configFile: false,
  logLevel: "warn",
  build: {
    write: false,
    lib: { entry: "src/tree-app.ts", formats: ["iife"], name: "TreeLights" },
  },
});
const js = output
  .find((part) => part.type === "chunk")
  .code.replaceAll(/<\/script/gi, "<\\/script");
const template = await readFile("src/tree-app.html", "utf8");
await writeFile(
  "dist/src/tree-lights.html",
  template.replace("<script></script>", () => "<script>" + js + "</script>"),
);
