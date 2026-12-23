import { describe, expect, it } from "vitest";
import {
  dailyGift,
  flightAt,
  flightSummary,
  holidayClock,
  stops,
} from "../src/shared/season.js";
import { treeLights, bulbs, levelCount } from "../src/shared/lights.js";
import { Dash, lanes, runSeconds } from "../docs/games/flight.js";
import english from "../story.en.json" with { type: "json" };
import spanish from "../story.es.json" with { type: "json" };

describe("local December calendar", () => {
  it("has a different gift at midnight on every date in December", () => {
    const titles = new Set<string>();
    for (let day = 1; day <= 31; day++) {
      const gift = dailyGift(new Date(2026, 11, day));
      expect(gift.date).toBe("2026-12-" + String(day).padStart(2, "0"));
      expect(gift).toEqual(dailyGift(new Date(2026, 11, day, 23, 59, 59)));
      expect(gift.activity.length).toBeGreaterThan(12);
      titles.add(gift.title);
    }
    expect(titles.size).toBe(31);
  });

  it("celebrates all of Christmas Day and counts down to New Year afterward", () => {
    const local = (day: number, hours = 0, minutes = 0, seconds = 0) =>
      holidayClock(new Date(2026, 11, day, hours, minutes, seconds));
    expect(local(24, 23, 59, 59)).toMatchObject({
      holiday: "Christmas",
      celebrating: false,
      totalSeconds: 1,
    });
    expect(local(25)).toMatchObject({ celebrating: true, totalSeconds: 0 });
    expect(local(25, 23, 59, 59).celebrating).toBe(true);
    expect(local(26)).toMatchObject({
      celebrating: false,
      holiday: "New Year",
      days: 6,
    });
    expect(local(31, 23, 59, 59).totalSeconds).toBe(1);
    expect(local(32)).toMatchObject({
      holiday: "Christmas",
      celebrating: false,
    });
  });

  it("keeps the illustrated story and translations on the same pages", () => {
    for (let n = 1; n <= 6; n++) {
      for (const story of [english, spanish]) {
        const lines = story.filter((line) => line.page === n);
        expect(lines).toHaveLength(4);
        expect(lines.every((line) => line.text.trim().length > 0)).toBeTruthy();
      }
    }
  });
});

describe("the single worldwide schedule", () => {
  it("takes off and returns at the announced UTC instants", () => {
    expect(flightAt(new Date("2026-12-24T17:59:59Z"))).toMatchObject({
      phase: "waiting",
      position: 0,
    });
    expect(flightAt(new Date("2026-12-24T18:00:00Z"))).toMatchObject({
      phase: "flying",
      position: 0,
    });
    expect(flightAt(new Date("2026-12-25T02:00:00Z"))).toMatchObject({
      phase: "home",
      position: 14,
      next: null,
    });
    expect(flightSummary(new Date("2026-12-26T08:00:00Z"))).toContain(
      "Back at the North Pole",
    );
  });
  it("hits each waypoint once and interpolates every leg", () => {
    stops.slice(0, -1).forEach((stop, i) => {
      const start = Date.parse(stop.arrivalTime);
      const end = Date.parse(stops[i + 1].arrivalTime);
      expect(end).toBeGreaterThan(start);
      expect(flightAt(new Date(start))).toMatchObject({
        stop,
        next: stops[i + 1],
        position: i,
      });
      expect(flightAt(new Date((start + end) / 2)).position).toBeCloseTo(
        i + 0.5,
      );
    });
  });
});

describe("Tree Lights", () => {
  it("every combination of moves is reversible and every hint leads toward a solution", () => {
    for (let mask = 0; mask < 2 ** bulbs.length; mask++) {
      const level = (mask % levelCount) + 1;
      const moves = bulbs.filter((_, i) => mask & (1 << i));
      const first = treeLights(level, moves);
      expect(treeLights(level, [...moves, "B2", "b2"]).lit).toEqual(first.lit);
      let result = first;
      for (let i = 0; i < 9 && result.hint; i++) {
        moves.push(result.hint);
        result = treeLights(level, moves);
      }
      expect(result.solved).toBe(true);
      expect(result.lit.every(Boolean)).toBe(true);
    }
  });
  it("flips only the chosen square and its four-way neighbors", () => {
    expect(treeLights(1).lit).toEqual([
      true,
      false,
      true,
      false,
      false,
      false,
      true,
      false,
      true,
    ]);
    expect(treeLights(1, ["B2", "A1"]).lit).toEqual([
      false,
      false,
      true,
      false,
      true,
      true,
      true,
      true,
      true,
    ]);
  });
  it("explains invalid coordinates and levels", () => {
    expect(() => treeLights(1, ["A4"])).toThrow("A1 to C3");
    for (const n of [0, 1.5, 7, Number.NaN])
      expect(() => treeLights(n)).toThrow("1 to 6");
  });
});

describe("Sleigh Dash physics", () => {
  it("has the same full-run score and streak at different refresh rates", () => {
    const run = (rate: number) => {
      const game = new Dash(() => 0.5);
      for (let i = 0; i < runSeconds * rate + 1; i++)
        game.advance(1 / rate, () => {});
      expect(game.gifts).toBeGreaterThanOrEqual(10);
      expect(game.time).toBe(runSeconds);
      const score = game.score;
      game.advance(1, () => {
        throw Error("game has ended");
      });
      expect(game.score).toBe(score);
      return [game.gifts, game.bestStreak, score];
    };
    expect(run(30)).toEqual(run(60));
    expect(run(60)).toEqual(run(120));
  });
  it("clamps steering and protects the score for four seconds after a star", () => {
    const game = new Dash(() => 0.5);
    game.steer(-1);
    expect(game.lane).toBe(0);
    game.steer(3);
    expect(game.lane).toBe(2);
    game.steer(1);
    const catchDrop = (kind: "coal" | "gift" | "star") => {
      game.drops = [{ kind, y: lanes[1], x: 67 }];
      game.advance(0.01, () => {});
    };
    catchDrop("coal");
    expect(game.score).toBe(0);
    catchDrop("gift");
    catchDrop("star");
    expect(game.power).toBe(4);
    catchDrop("coal");
    expect(game.score).toBe(10);
    for (let i = 0; i < 410; i++) {
      game.drops = [];
      game.advance(0.01, () => {});
    }
    expect(game.power).toBe(0);
    catchDrop("coal");
    expect(game.score).toBe(0);
    expect(game.streak).toBe(0);
  });
});
