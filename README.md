# Christmas Fun · December 2026

A snowman taps on Santa’s window with one last parcel. The address is **Zero, Lighthouse Lane**. The route planner has skipped every house numbered zero.

[![North Pole village, Santa’s sleigh and the Holiday Arcade](docs/public/village-preview.jpg)](https://markcoleman.github.io/christmas-fun/)

[GitHub Pages](https://markcoleman.github.io/christmas-fun/) · [Terminal edition](#in-the-terminal) · [MCP guide](src/README.md) · [Art, sound and credits](ART.md)

## Visit the village

Use Node.js 24 or 26 and npm. From the repository root, run

```sh
npm ci
npm run dev
```

Open the local URL Vite prints, usually [localhost:5173](http://localhost:5173/). In VS Code you can also use **Dev Containers → Reopen in Container**. The container installs dependencies and builds both editions.

- **Meet Pip.** Find the snowman and tap the crescent moon to make a wish. Open **Daily Gift** for a new activity at local midnight. The Christmas clock celebrates all day on the 25th and switches to New Year on the 26th.
- **Visit the arcade.** In Sleigh Dash, steer with ↑ and ↓, keys 1–3 or a finger. Space pauses the flight. Catch ten gifts in 30 seconds. A gold star shields you from coal and attracts gifts. Match six or eight pairs in Gift Match, then try all six Tree Lights puzzles.
- **Read the story.** Turn pages with the arrow keys. Choose English or Español. The English reading turns the pages for you. The book remembers an unfinished page. Reach the last page to try fixing Santa’s route in JavaScript.
- **Sing with the band.** Pick one of four carols, slow it down, or try the word challenge. Answer when the music pauses. Each right word earns ten points. The game uses no microphone.
- **Follow the sleigh.** Santa Tracker has a fictional 15-stop flight from December 24 at 18:00 UTC to December 25 at 02:00 UTC. The clock follows that schedule. Replay, pause, change speed or jump to a city anytime. The map and music work offline.
- **Make a card.** Choose a scene, write a note, then draw a tiny stamp with touch, mouse or the keyboard. Download a 1200 × 900 PNG or use the device’s share sheet when available.
- **Collect nine stars.** The star counter shows what’s left and links directly to each activity. The lighthouse keeper has a surprise for anyone who finds all nine.

The speaker switches on the village soundtrack and game sounds. The snowflake controls animation and respects reduced motion by default. The village needs no account, API keys or analytics. Scores, stars, reading progress, stamp and motion preference are stored in the browser. The app keeps the text of a postcard in the open editor only. Saving or sharing includes it in the image.

### Take it offline

```sh
npm run build
npm run preview
```

Open [localhost:4173](http://localhost:4173/) and look for **Ready offline** in the footer after the first visit. The production site caches its pages, music, fonts, illustrations and map on HTTPS or localhost. Install it from the browser menu where supported. Close old village tabs before reopening an updated build. Development mode leaves offline caching off.

## In the terminal

```sh
npm start                        # Read the timed story with ASCII art
LANGUAGE=es npm start -- --fast  # Spanish, without the pauses
npm run karaoke                  # Text sing-along and missing words
npm start -- today               # Today's gift and holiday clock
npm start -- track               # Simulated flight status
npm start -- lights 2 A1 --hint  # Show the board after pressing A1
npm start -- lights 2 A1 C3      # Replay the moves including C3
npm start -- help                # All commands, including jokes and trivia
```

After a build, `node dist/index.js` accepts the same arguments without recompiling. Try `RUN_EASTER_EGG=true`, `ONCALL=true`, or `CODE_COVERAGE=100%` with the story. Santa’s coverage postscript is a joke. Actual coverage comes from `npm test`.

## Bring a puzzle to an assistant

Run `npm run test:mcp` to start a local client, discover the tools and solve a puzzle over stdio. The [MCP server](src/README.md) offers four tools, five resources and two prompts. Tree Lights includes a clickable [MCP App](https://modelcontextprotocol.io/extensions/apps/overview) and a text board. See the [examples](src/EXAMPLES.md) for a turn-by-turn game.

## Check the build

| Command                                        | What it checks                                                                                                                                                            |
| ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run check`                                | Script lint, TypeScript, CLI and web builds, Vitest with coverage and the real stdio connection                                                                           |
| `npm test`                                     | Calendar boundaries, flight data, games, CLI, translations, carols and MCP                                                                                                |
| `npx playwright install --only-shell chromium` | One-time browser setup. Add `--with-deps` on Linux when needed                                                                                                            |
| `npm run test:e2e`                             | Production build under `/christmas-fun/`, keyboard and touch layouts, accessibility scans, browser audio, offline navigation, downloads, embedded game and all nine stars |
| `npm run showcase`                             | Regenerates the README image from a local browser at a fixed Christmas Eve time                                                                                           |

To run additional engines, install them with `npx playwright install firefox webkit` and run `npx playwright test --browser=all` after a build.

### Containers

```sh
docker build -t christmas-fun:2026 .
docker run --rm -e LANGUAGE=es christmas-fun:2026
docker run --rm -it christmas-fun:2026 node dist/karaoke.js

docker build --target site -t christmas-fun-site:2026 .
docker run --rm -p 127.0.0.1:8080:80 christmas-fun-site:2026
```

Open [localhost:8080](http://localhost:8080/) for the containerized village.

## How the pieces fit

```mermaid
flowchart LR
  stories[English and Spanish stories] --> CLI
  stories --> Web
  stories --> MCP
  carols[Carol lyrics] --> CLI
  carols --> Web
  shared[Calendar, flight, puzzles and holiday spirit] --> CLI
  shared --> Web
  shared --> MCP
  MCP --> App[Embedded Tree Lights]
  Web[Vite site] --> Static[dist/site]
  Static --> Cache[Offline cache]
```

The three page entries and bundled artwork live in [docs](docs). [src/shared](src/shared) contains the game, calendar and holiday logic used across the browser, CLI and server. GitHub Actions builds and publishes **dist/site** on changes to the web inputs on `main`. Use **GitHub Actions** as the Pages source. A local build stays local.

Project code is [MIT licensed](LICENSE). Music, font, map and illustration details are listed in [ART.md](ART.md) and the production site’s Credits link.
