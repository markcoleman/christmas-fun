import { beforeAll, afterAll, describe, it, expect } from "vitest";
import { Client, InMemoryTransport } from "@modelcontextprotocol/client";
import { createServer, treeUri } from "../src/mcp-server.js";

describe("Christmas Fun MCP", () => {
  const client = new Client({ name: "test", version: "1" });
  const server = createServer();
  beforeAll(async () => {
    const [a, b] = InMemoryTransport.createLinkedPair();
    await server.connect(a);
    await client.connect(b);
  });
  afterAll(async () => {
    await client.close();
    await server.close();
  });

  it("advertises all the tools, including the UI for Tree Lights", async () => {
    const { tools } = await client.listTools();
    expect(tools.map((t) => t.name).sort()).toEqual([
      "check_naughty_or_nice",
      "get_holiday_message",
      "north_pole_today",
      "tree_lights",
    ]);
    expect(
      tools.find((t) => t.name === "tree_lights")?._meta?.ui,
    ).toMatchObject({ resourceUri: treeUri });
  });
  it.each(["cheerful", "motivational", "funny"])(
    "returns a %s greeting",
    async (mood) => {
      const result = await client.callTool({
        name: "get_holiday_message",
        arguments: { mood },
      });
      expect(result.content).toMatchObject([
        { type: "text", text: expect.any(String) },
      ]);
      expect(result.isError).toBeFalsy();
    },
  );
  it.each([
    ["test the fix", "Nice list"],
    ["// TODO: hack", "Naughty list"],
    ["test console.log", "Mixed bag"],
    ["breakfast", "Neutral"],
  ])("evaluates %s", async (code, expected) => {
    const result = await client.callTool({
      name: "check_naughty_or_nice",
      arguments: { code_or_message: code },
    });
    expect(result.content[0]).toMatchObject({
      text: expect.stringContaining(expected),
    });
  });
  it("returns the same type of daily gift and simulated flight as the CLI", async () => {
    const result = await client.callTool({
      name: "north_pole_today",
      arguments: {},
    });
    expect(result.structuredContent).toMatchObject({
      gift: { date: expect.any(String) },
      flight: expect.stringContaining("Simulation"),
    });
  });
  it("supports text play, hints and solving without cross-player state", async () => {
    const play = (args: Record<string, unknown>) =>
      client.callTool({ name: "tree_lights", arguments: args });
    expect(
      (await play({ level: 2, moves: ["A1"], hint: true })).structuredContent,
    ).toMatchObject({ hint: "C3", solved: false });
    expect(
      (await play({ level: 2, moves: ["A1", "C3"] })).structuredContent,
    ).toMatchObject({ solved: true });
    const fresh = await play({});
    expect(fresh.structuredContent).toMatchObject({
      level: 1,
      moves: [],
      solved: false,
    });
    expect(fresh.structuredContent).not.toHaveProperty("hint");
    expect(fresh.content[0]).toMatchObject({
      text: expect.stringContaining("A B C"),
    });
  });
  it("rejects illegal moves", async () => {
    const result = await client.callTool({
      name: "tree_lights",
      arguments: { moves: ["Z1"] },
    });
    expect(result.isError).toBe(true);
  });
  it("reads both stories, the flight plan and the tree", async () => {
    const { resources } = await client.listResources();
    expect(resources.map((r) => r.uri)).toContain(treeUri);
    for (const path of [
      "story/en",
      "story/es",
      "flight/2026",
      "ascii-art/tree",
    ]) {
      const uri = "christmas://" + path;
      const { contents } = await client.readResource({ uri });
      expect(contents[0]).toMatchObject({ uri, text: expect.any(String) });
      const data = contents[0];
      if (!("text" in data)) throw new Error("Expected text");
      if (path.startsWith("story"))
        expect(
          JSON.parse(data.text).filter(
            (line: { page: number }) => line.page === 6,
          ),
        ).toHaveLength(4);
      else if (path === "flight/2026")
        expect(JSON.parse(data.text)).toHaveLength(15);
      else expect(data.text).toContain("jgs");
    }
  });
  it.each([
    ["festive_code_review", "code"],
    ["christmas_commit_message", "changes"],
  ])("renders %s", async (name, key) => {
    expect((await client.listPrompts()).prompts.map((p) => p.name)).toContain(
      name,
    );
    const result = await client.getPrompt({
      name,
      arguments: { [key]: "the toy workshop" },
    });
    expect(result.messages[0].content).toMatchObject({
      text: expect.stringContaining("the toy workshop"),
    });
  });
});
