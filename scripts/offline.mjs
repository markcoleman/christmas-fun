import { createHash } from "node:crypto";
import { readdir, readFile, writeFile, stat } from "node:fs/promises";
import { join } from "node:path";

const root = "dist/site";
const worker = await readFile("scripts/worker.js", "utf8");
const files = [];
const hash = createHash("sha256").update(worker);
const licenses = await readFile(join(root, "licenses.txt"), "utf8");
const license = await readFile("LICENSE", "utf8");
await writeFile(
  join(root, "licenses.txt"),
  `Christmas Fun · December 2026

${license}

Art and sound
The village, storybook and arcade illustrations were generated with ImageGen.
Sound generated the original village music and English narration.
See https://github.com/markcoleman/christmas-fun/blob/main/ART.md for details.

Carols
Instrumentals and timing files by RocketKaraoke, https://rocketkaraoke.com/songs/
Creative Commons Attribution 4.0, https://creativecommons.org/licenses/by/4.0/
Jingle Bells, Deck the Halls and We Wish You a Merry Christmas were shortened.
Silent Night is uncut. The line timings are adapted for the village songbook.

Libraries, typefaces and map data
${licenses}
`,
);
// Include public files and unhashed HTML in the version, along with Vite assets.
for (const path of (await readdir(root, { recursive: true })).sort()) {
  const file = join(root, path);
  if (
    path === "sw.js" ||
    path === "village-preview.jpg" ||
    !(await stat(file)).isFile()
  )
    continue;
  const url = path.replaceAll("\\", "/");
  files.push(url);
  hash.update(url).update(await readFile(file));
}
const version = hash.digest("hex").slice(0, 16);
await writeFile(
  join(root, "sw.js"),
  `const assets=${JSON.stringify(files)},version="${version}";\n${worker}`,
);
