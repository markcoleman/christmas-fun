import { Client } from "@modelcontextprotocol/client";
import { StdioClientTransport } from "@modelcontextprotocol/client/stdio";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";

export async function connect() {
  const client = new Client({ name: "north-pole-test", version: "1.0.0" });
  const serverPath = fileURLToPath(new URL("./mcp-server.js", import.meta.url));
  await client.connect(
    new StdioClientTransport({ command: process.execPath, args: [serverPath] }),
  );
  return client;
}

const client = await connect();
try {
  const { tools } = await client.listTools();
  const { resources } = await client.listResources();
  const { prompts } = await client.listPrompts();
  assert.equal(tools.length, 4);
  assert.equal(resources.length, 5);
  assert.equal(prompts.length, 2);
  const solved = await client.callTool({
    name: "tree_lights",
    arguments: { level: 1, moves: ["B2"] },
  });
  assert.ok(
    solved.structuredContent &&
      typeof solved.structuredContent === "object" &&
      "solved" in solved.structuredContent &&
      solved.structuredContent.solved === true,
  );
  const { contents } = await client.readResource({
    uri: "ui://christmas-fun/tree-lights.html",
  });
  assert.ok("text" in contents[0] && contents[0].text.includes("<script>"));
  console.log(
    "MCP stdio OK · 4 tools, 5 resources, 2 prompts, puzzle and embedded app",
  );
} finally {
  await client.close();
}
