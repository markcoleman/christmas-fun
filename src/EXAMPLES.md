# Try the Christmas tools

After [connecting a client](README.md), ask it to open today’s North Pole gift or to start level two of Tree Lights.

## Play a turn

The following objects are the arguments to `tools/call`. Every turn has enough information to reconstruct the whole board.

```json
{
  "name": "tree_lights",
  "arguments": { "level": 2, "moves": ["A1"], "hint": true }
}
```

The suggested next move is C3. A switch flips its own bulb and the adjacent bulbs to its left, right, above and below. Repeat a switch to undo its effect.

```json
{ "name": "tree_lights", "arguments": { "level": 2, "moves": ["A1", "C3"] } }
```

All nine bulbs now shine. You can replay the same turn with `node dist/index.js lights 2 A1 C3`.

## Other requests

```json
{ "name": "north_pole_today", "arguments": {} }
```

```json
{ "name": "get_holiday_message", "arguments": { "mood": "funny" } }
```

```json
{
  "name": "check_naughty_or_nice",
  "arguments": {
    "code_or_message": "fix: deliver to house zero and add a test"
  }
}
```

Try a prompt with `prompts/get`. The code below contains the bug from the story. Ask the assistant what happens to number zero.

```json
{
  "name": "festive_code_review",
  "arguments": { "code": "const stops = addresses.filter(a => a.number)" }
}
```

```json
{
  "name": "christmas_commit_message",
  "arguments": { "changes": "Keep numeric house zero when filtering addresses" }
}
```

## Read the story from Node

This example runs as an ES module in the repository root after `npm run build:cli`.

```js
import { Client } from "@modelcontextprotocol/client";
import { StdioClientTransport } from "@modelcontextprotocol/client/stdio";

const client = new Client({ name: "story-reader", version: "1.0.0" });
await client.connect(
  new StdioClientTransport({
    command: process.execPath,
    args: ["dist/src/mcp-server.js"],
  }),
);
try {
  const { contents } = await client.readResource({
    uri: "christmas://story/en",
  });
  const story = JSON.parse(contents[0].text);
  for (const entry of story.filter((line) => line.page === 1)) {
    console.log(entry.text);
  }
} finally {
  await client.close();
}
```
