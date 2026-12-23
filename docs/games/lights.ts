import { bulbs, levelCount, treeLights } from "../../src/shared/lights";
import { award, find, icon, panel, remember, recall } from "../ui";
import { pixel } from "../sprites";
import { chime, tone } from "../sound";

export function lights() {
  const { body } = panel("Tree Lights", "lights-game");
  body.innerHTML = `<div class="score-strip">
    <span id="level"></span><span id="moves"></span><span id="par"></span></div>
    <div class="tree-board">${pixel("star", 52)}<div class="bulbs"></div></div>
    <p class="tip" role="status"></p>
    <div class="row">
      <button class="action" id="hint">${icon("Lightbulb", 18)} Hint</button>
      <button class="action" id="reset">${icon("RotateCcw", 18)} Reset</button>
      <button class="action primary" id="next"></button>
    </div><div class="row levels" aria-label="Puzzle levels"></div>`;
  const saved = Number(recall("lights.level"));
  let level =
    saved > 0 && saved <= levelCount && Number.isInteger(saved) ? saved : 1;
  let moves: string[] = [];
  const info = find(".tip", body);
  const next = find("#next", body);
  const hint = find("#hint", body);
  const switches = bulbs.map((bulb, i) => {
    const button = document.createElement("button");
    button.textContent = bulb;
    button.onclick = () => {
      moves.push(bulb);
      tone(67 + i);
      refresh();
    };
    find(".bulbs", body).append(button);
    return button;
  });
  function refresh() {
    const { solved, par, lit } = treeLights(level, moves);
    switches.forEach((button, i) => {
      button.setAttribute("aria-pressed", String(lit[i]));
      button.setAttribute("aria-label", bulbs[i] + (lit[i] ? " on" : " off"));
      button.classList.remove("suggest");
      button.disabled = solved;
    });
    find("#level", body).textContent = "Level " + level + " / " + levelCount;
    find("#par", body).textContent = "Par · " + par;
    find("#moves", body).textContent = "Moves · " + moves.length;
    find(".tree-board", body).classList.toggle("lit", solved);
    next.hidden = !solved;
    hint.hidden = solved;
    next.textContent = level === levelCount ? "Play again" : "Next level";
    info.textContent =
      "Light every bulb. A tap flips that bulb and its neighbors above, below, left and right.";
    if (solved) {
      info.textContent =
        (moves.length === par ? "Perfect! " : "You lit the tree! ") +
        (level === levelCount
          ? "Final level complete."
          : "Ready for level " + (level + 1) + "?");
      chime();
      if (level === 3) award("lights");
      remember("lights.solved." + level, "yes");
      remember("lights.level", String(Math.min(levelCount, level + 1)));
      next.focus({ preventScroll: true });
    }
    const choices = find(".levels", body);
    choices.replaceChildren();
    for (let i = 1; i <= levelCount; i++) {
      const completed = recall("lights.solved." + i);
      const b = document.createElement("button");
      b.setAttribute(
        "aria-label",
        "Level " + i + (completed ? ", completed" : ""),
      );
      if (i === level) b.setAttribute("aria-current", "step");
      b.className = "round";
      b.textContent = String(i);
      if (completed) b.insertAdjacentHTML("beforeend", icon("Check", 13));
      b.onclick = () => {
        choose(i);
        switches[0].focus({ preventScroll: true });
      };
      choices.append(b);
    }
  }
  function choose(n: number) {
    moves = [];
    level = n;
    refresh();
  }
  hint.onclick = () => {
    const target = treeLights(level, moves).hint;
    if (!target) return;
    const button = switches[bulbs.indexOf(target)];
    button.classList.add("suggest");
    info.textContent = "Try " + target + " next.";
    button.focus({ preventScroll: true });
  };
  next.onclick = () => {
    choose((level % levelCount) + 1);
    switches[0].focus({ preventScroll: true });
  };
  find("#reset", body).onclick = () => choose(level);
  refresh();
}
