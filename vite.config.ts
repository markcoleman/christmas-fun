import { defineConfig } from "vite";
import { resolve } from "node:path";

export default defineConfig({
  root: "docs",
  base: "./",
  build: {
    outDir: "../dist/site",
    emptyOutDir: true,
    license: { fileName: "licenses.txt" },
    rolldownOptions: {
      input: ["index", "santa-tracker", "karaoke"].map((name) =>
        resolve("docs", name + ".html"),
      ),
    },
  },
});
