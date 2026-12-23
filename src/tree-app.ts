import { App } from "@modelcontextprotocol/ext-apps";
import { treeLights, bulbs, levelCount } from "./shared/lights.js";

// The sandbox needs no cookies, network, parent DOM access or persisted state.
const app = new App({ name: "Tree Lights", version: "2026.12.0" });
const grid = document.querySelector("#grid")!;
const status = document.querySelector("#status")!;
const hint = document.querySelector<HTMLButtonElement>("#hint")!;
const next = document.querySelector<HTMLButtonElement>("#next")!;
let level = 1;
let moves: string[] = [];
const buttons = bulbs.map((id) => {
  const b = document.createElement("button");
  b.textContent = id;
  b.onclick = () => {
    moves.push(id);
    show();
  };
  grid.append(b);
  return b;
});

function show(tip = false) {
  const { lit, solved, hint: cell, par } = treeLights(level, moves);
  buttons.forEach((button, i) => {
    button.setAttribute("aria-pressed", String(lit[i]));
    button.disabled = solved;
  });
  status.textContent = solved
    ? "Every bulb is lit!"
    : tip
      ? "Try " + cell + " next."
      : `Level ${level} · ${moves.length} moves · Par ${par}`;
  hint.hidden = solved;
  next.hidden = !solved;
  next.textContent = level === levelCount ? "Start over" : "Next level";
}
hint.onclick = () => show(true);
next.onclick = () => {
  level = (level % levelCount) + 1;
  moves = [];
  show();
  buttons[0].focus();
};
document.querySelector<HTMLButtonElement>("#reset")!.onclick = () => {
  moves = [];
  show();
};
app.ontoolresult = (result) => {
  const data = result.structuredContent;
  if (
    !data ||
    typeof data !== "object" ||
    !("level" in data) ||
    !("moves" in data)
  )
    return;
  if (
    typeof data.level !== "number" ||
    !Number.isInteger(data.level) ||
    data.level < 1 ||
    data.level > levelCount
  )
    return;
  if (
    !Array.isArray(data.moves) ||
    data.moves.length > 256 ||
    !data.moves.every((m) => bulbs.includes(m))
  )
    return;
  level = data.level;
  moves = [...data.moves];
  show("hint" in data);
};
show();
if (window.parent !== window)
  void app.connect().catch(() => {
    status.textContent = "Play locally · Level 1";
  });
