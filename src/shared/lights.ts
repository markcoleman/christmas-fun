// An all-lit tree is scrambled with the same reversible switches the player uses.
// With a 3×3 board every pattern has a unique minimal set of switches.
export const bulbs = ["A1", "B1", "C1", "A2", "B2", "C2", "A3", "B3", "C3"];
const levels = [
  ["B2"],
  ["A1", "C3"],
  ["B1", "A3", "C3"],
  ["A2", "C1", "B2", "C3"],
  ["A1", "A3", "B2", "C1", "C3"],
  ["A2", "B1", "B2", "B3", "C2", "C3"],
];
export const levelCount = levels.length;

export function treeLights(level = 1, moves: string[] = []) {
  if (!Number.isInteger(level) || level < 1 || level > levelCount)
    throw new RangeError("Choose a level from 1 to " + levelCount + ".");
  const remaining = new Set(levels[level - 1]);
  for (const move of moves) {
    const cell = move.toUpperCase();
    if (!bulbs.includes(cell))
      throw new RangeError("Choose a bulb from A1 to C3.");
    if (remaining.has(cell)) remaining.delete(cell);
    else remaining.add(cell);
  }
  const lit = bulbs.map((_, i) => {
    let on = true;
    for (const name of remaining) {
      const j = bulbs.indexOf(name);
      const distance =
        Math.abs((i % 3) - (j % 3)) +
        Math.abs(Math.floor(i / 3) - Math.floor(j / 3));
      if (distance <= 1) on = !on;
    }
    return on;
  });
  const board = [
    "    A B C",
    ...[0, 1, 2].map(
      (row) =>
        row +
        1 +
        "   " +
        lit
          .slice(row * 3, row * 3 + 3)
          .map((on) => (on ? "★" : "·"))
          .join(" "),
    ),
  ].join("\n");
  return {
    board,
    lit,
    solved: remaining.size === 0,
    hint: [...remaining][0] ?? null,
    par: levels[level - 1].length,
  };
}
