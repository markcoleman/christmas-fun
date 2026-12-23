import { afterEach, beforeEach, describe, it, expect, vi } from "vitest";
import { Readable, Writable } from "node:stream";
import { run } from "../index.js";
import { runKaraoke } from "../karaoke.js";

describe("terminal commands", () => {
  let lines: string[];
  const output = () => lines.join("\n");
  beforeEach(() => {
    lines = [];
    vi.spyOn(console, "log").mockImplementation((...args) => {
      lines.push(args.join(" "));
    });
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.useRealTimers();
  });

  it.each([
    ["help", "December 2026"],
    ["joke", "🎅"],
    ["activity", "✨"],
    ["trivia", "https://"],
    ["countdown", "New Year"],
    ["track", "Simulation"],
  ])("%s has its own output", async (command, message) => {
    await run([command]);
    expect(output()).toContain(message);
    expect(output()).not.toContain("Zero, Lighthouse Lane · Christmas");
  });
  it("opens today's gift using local time", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 25, 19, 0));
    await run(["today"]);
    expect(output()).toContain("Merry Christmas!");
    expect(output()).toContain("The best present");
  });
  it("distinguishes a hint, a solution and an invalid command", async () => {
    await run(["lights", "2", "a1", "--hint"]);
    expect(output()).toContain("Try C3 next.");
    await run(["lights", "2", "a1", "c3"]);
    expect(output()).toContain("Every bulb is lit!");
    await expect(run(["lights", "2", "z7"])).rejects.toThrow(/A1 to C3/);
    await expect(run(["oops"])).rejects.toThrow(/help/);
  });
  it("reads in Spanish and falls back for an unknown locale", async () => {
    vi.stubEnv("LANGUAGE", "es");
    await run(["story"]);
    expect(output()).toContain("Calle del Faro, número cero");
    expect(output()).toContain("¡Feliz Navidad");
    const warn = vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubEnv("LANGUAGE", "xx");
    await run([]);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("English"));
    expect(output()).toContain("Zero, Lighthouse Lane");
  });

  async function play(answers: string[]) {
    const input = Readable.from([answers.join("\n") + "\n"]);
    const prompt = new Writable({
      write(_data, _encoding, next) {
        next();
      },
    });
    await runKaraoke(input, prompt);
  }
  it("queues typed-ahead answers for an entire word challenge", async () => {
    await play(["2", "4", "Christmas", " KIN ", "year", "", "3"]);
    expect(output()).toContain("30/30 points");
    expect(output()).toContain("Thanks for singing");
  });
  it("can retry bad menu choices, go back, and finish a sing-along", async () => {
    await play(["wrong", "2", "1.5", "6", "1", "4", "", "3"]);
    expect(output()).toContain("Invalid choice");
    expect(output()).toContain("Great singing");
  });
  it("reveals missed words and exits cleanly at end of input", async () => {
    await play(["2", "4", "winter", "kin", ""]);
    expect(output()).toContain('The word was "Christmas"');
    expect(output()).toContain("10/30 points");
  });
});
