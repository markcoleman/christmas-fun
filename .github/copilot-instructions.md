# Christmas Fun · December 2026

This repository ships a browser village, a terminal story and karaoke game, and a local MCP server with a playable Tree Lights view. Pip the snowman and a missed delivery to house zero tie them together.

## Development

- Use Node 24 or 26, `npm ci`, then `npm run dev` for the village.
- Use strict TypeScript and ES modules. Node imports use emitted `.js` paths and JSON import attributes. Vite resolves browser modules and bundled assets.
- Use [src/shared](../src/shared) for code shared by the CLI, MCP and website. The browser and terminal use the same story files, carol lyrics and simulated route.
- Keep device-local holiday dates separate from the flight’s UTC schedule. Exercise dates in more than one time zone.
- The six story pages have matching English and Spanish text, pictures and English narration cues. When editing the English words, check the recording and cue timings in [storybook.ts](../docs/storybook.ts).
- Keep the pixel art, legible color contrast, keyboard focus, touch controls and reduced-motion behavior. Audio starts from an intentional user action. Use the shared panel, sound and progress helpers.
- The production site uses relative paths under [dist/site](../README.md). Its service worker caches local files. Bundle new assets and record their sources and licensing in [ART.md](../ART.md).
- The MCP server communicates over stdio. Write diagnostics to stderr. A text-only client can play the same puzzle as a host with MCP Apps support.
- Preserve terminal Easter eggs for `RUN_EASTER_EGG`, `ONCALL` and `CODE_COVERAGE` and the occasional Santa and debug messages.

## Validation

- `npm run check` runs script lint, builds, Vitest and a real stdio connection.
- `npx playwright install --only-shell chromium` sets up the browser. `npm run test:e2e` exercises the built site under its Pages subpath, including an entire nine-star visit.
- When the landing page changes, `npm run showcase` refreshes the README screenshot. Review it on desktop and check a narrow phone layout separately.
