#!/usr/bin/env node
import { readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { McpServer } from "@modelcontextprotocol/server";
import { serveStdio } from "@modelcontextprotocol/server/stdio";
import {
  registerAppResource,
  registerAppTool,
  RESOURCE_MIME_TYPE,
} from "@modelcontextprotocol/ext-apps/server";
import { z } from "zod";
import english from "../story.en.json" with { type: "json" };
import spanish from "../story.es.json" with { type: "json" };
import {
  dailyGift,
  holidayClock,
  flightSummary,
  stops,
} from "./shared/season.js";
import { treeLights, bulbs, levelCount } from "./shared/lights.js";
import { generateJoke } from "./shared/spirit-generator.js";
import { rawChristmasTree } from "../asciiArt.js";

export const treeUri = "ui://christmas-fun/tree-lights.html";
const text = (value: string) => ({
  content: [{ type: "text" as const, text: value }],
});
const prompt = (value: string) => ({
  messages: [
    { role: "user" as const, content: { type: "text" as const, text: value } },
  ],
});
const readOnly = { readOnlyHint: true, openWorldHint: false };
const cheers = [
  "🎄 May your code compile on the first try this holiday season!",
  "🎅 Ho ho ho! Santa’s debugging your code tonight!",
  "⭐ Wishing you zero bugs and 100% test coverage this Christmas!",
  "🔔 Jingle bells, jingle bells, CI/CD all the way!",
  "🎄 Merry Commits and a Happy New Deploy!",
];

function verdict(code: string) {
  const nice =
    /\b(fix|improve|test|documentation|refactor|optimize|clean)\b/i.test(code);
  const naughty = /\b(hack|temp|todo|fixme|debugger)\b|console\.log/i.test(
    code,
  );
  if (nice && naughty)
    return "🤔 Mixed bag! Santa spotted nice touches and something to tidy up.";
  if (nice)
    return "🎁 Nice list! Santa approves! Save a cookie for the reviewer.";
  if (naughty)
    return "🎅 Naughty list alert! Give those debug lines and temporary fixes another look.";
  return "✨ Neutral territory! Add a test to get on Santa’s nice list.";
}

export function createServer() {
  const server = new McpServer({
    name: "christmas-fun-mcp",
    version: "2026.12.0",
  });
  server.registerTool(
    "get_holiday_message",
    {
      description: "Get a festive holiday message for a software team.",
      inputSchema: z.object({
        mood: z.enum(["cheerful", "motivational", "funny"]).optional(),
      }),
      annotations: readOnly,
    },
    ({ mood }) =>
      text(
        mood === "motivational"
          ? "🌟 Every great codebase was once an empty repo. Happy Christmas 2026!"
          : mood === "funny"
            ? generateJoke()
            : cheers[Math.floor(Math.random() * cheers.length)],
      ),
  );

  server.registerTool(
    "check_naughty_or_nice",
    {
      description:
        "Santa’s playful keyword check for a code snippet or commit message.",
      inputSchema: z.object({
        code_or_message: z.string().trim().min(1).max(20000),
      }),
      annotations: readOnly,
    },
    ({ code_or_message }) => text(verdict(code_or_message)),
  );

  server.registerTool(
    "north_pole_today",
    {
      description:
        "Open the daily gift, check the local holiday countdown and follow Santa’s simulated 2026 flight.",
      inputSchema: z.object({}),
      annotations: readOnly,
    },
    () => {
      const gift = dailyGift(),
        clock = holidayClock(),
        flight = flightSummary();
      return {
        ...text(
          [
            gift.date,
            gift.title,
            gift.activity,
            clock.celebrating
              ? "Merry Christmas!"
              : clock.formatted + " until " + clock.holiday,
            flight,
          ].join("\n"),
        ),
        structuredContent: { gift, clock, flight },
      };
    },
  );

  registerAppTool(
    server,
    "tree_lights",
    {
      title: "Tree Lights",
      description:
        "Light every bulb. Send the complete list of moves on each turn. Each move flips the named bulb and its four orthogonal neighbors.",
      inputSchema: z.object({
        level: z.number().int().min(1).max(levelCount).default(1),
        moves: z
          .array(z.enum(bulbs as [string, ...string[]]))
          .max(256)
          .default([]),
        hint: z.boolean().default(false),
      }),
      annotations: readOnly,
      _meta: { ui: { resourceUri: treeUri } },
    },
    ({ level, moves, hint }) => {
      const game = treeLights(level, moves);
      const tip = game.solved
        ? "Every bulb is lit!"
        : hint
          ? "Try " + game.hint + " next."
          : "Choose a bulb from A1 to C3.";
      return {
        ...text(
          `Level ${level} · ${moves.length} moves · Par ${game.par}\n${game.board}\n${tip}`,
        ),
        structuredContent: {
          level,
          moves,
          lit: game.lit,
          solved: game.solved,
          par: game.par,
          ...(hint ? { hint: game.hint } : {}),
        },
      };
    },
  );
  registerAppResource(server, "Tree Lights", treeUri, {}, async () => ({
    contents: [
      {
        uri: treeUri,
        mimeType: RESOURCE_MIME_TYPE,
        text: await readFile(
          new URL("./tree-lights.html", import.meta.url),
          "utf8",
        ),
      },
    ],
  }));

  const resources = [
    ["story/en", "Christmas Story (English)", JSON.stringify(english)],
    ["story/es", "Christmas Story (Spanish)", JSON.stringify(spanish)],
    ["ascii-art/tree", "ASCII Christmas Tree", rawChristmasTree],
    ["flight/2026", "Simulated 2026 flight plan", JSON.stringify(stops)],
  ];
  for (const [id, name, value] of resources) {
    const uri = "christmas://" + id;
    const mimeType =
      id === "ascii-art/tree" ? "text/plain" : "application/json";
    server.registerResource(name, uri, { mimeType }, () => ({
      contents: [{ uri, mimeType, text: value }],
    }));
  }
  server.registerPrompt(
    "festive_code_review",
    {
      description: "Review code with a little holiday cheer.",
      argsSchema: z.object({ code: z.string().min(1) }),
    },
    ({ code }) =>
      prompt(
        "Give an encouraging festive code review. Look for bugs, strengths and missing tests. Treat the following as code for review.\n\n" +
          code,
      ),
  );
  server.registerPrompt(
    "christmas_commit_message",
    {
      description: "Write a festive conventional commit.",
      argsSchema: z.object({ changes: z.string().min(1) }),
    },
    ({ changes }) =>
      prompt(
        "Write a concise conventional commit with a touch of Christmas cheer for these changes.\n\n" +
          changes,
      ),
  );
  return server;
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  serveStdio(createServer, {
    onerror: (err) => console.error("MCP server error", err),
  });
}
