import { award, find, icon, panel, remember, recall } from "../ui";
import { pixel, type Sprite } from "../sprites";
import { chime, tone } from "../sound";

const prizes: Sprite[] = [
  "tree",
  "bell",
  "mail",
  "heart",
  "star",
  "santa",
  "pad",
  "hat",
];
function shuffle(pairs: number) {
  const cards = [...prizes.slice(0, pairs), ...prizes.slice(0, pairs)];
  for (let n = cards.length - 1; n > 0; n--) {
    const j = Math.floor(Math.random() * (n + 1));
    [cards[n], cards[j]] = [cards[j], cards[n]];
  }
  return cards;
}

export function match() {
  const { body, signal } = panel("Gift Match", "match");
  body.innerHTML = `<div class="score-strip"><span id="pairs"></span><span id="turns"></span><span id="record"></span></div>
    <div class="deck"></div><p class="tip" role="status"></p>
    <div class="row">
      <button class="action primary" id="reshuffle">${icon("Shuffle")} New game</button>
      <button class="action" id="difficulty"></button>
    </div>`;
  const deck = find(".deck", body);
  const status = find(".tip", body);
  const difficulty = find("#difficulty", body);
  let pairs = 6;
  let found = 0,
    turns = 0;
  let selected: number | null = null;
  let cards: Sprite[] = [];
  let locked = false;
  let flipBack: number;
  const record = () => "match." + pairs;
  function score() {
    find("#pairs", body).textContent = found + " / " + pairs + " pairs";
    find("#turns", body).textContent = turns + " turns";
    find("#record", body).textContent = "Best · " + (recall(record()) || "–");
  }
  function card(i: number) {
    return deck.children[i] as HTMLButtonElement;
  }
  function reveal(i: number, up: boolean) {
    const button = card(i);
    button.innerHTML = pixel(up ? cards[i] : "gift", 44);
    button.classList.toggle("open", up);
    button.setAttribute(
      "aria-label",
      "Gift " + (i + 1) + (up ? ", " + cards[i] : ""),
    );
    button.setAttribute("aria-pressed", String(up));
  }
  function flip(i: number) {
    if (locked || selected === i || card(i).disabled) return;
    reveal(i, true);
    tone(74, 0.19);
    if (selected === null) {
      selected = i;
      status.textContent = "You found a " + cards[i] + ". Pick its partner.";
      return;
    }
    turns++;
    const other = selected;
    selected = null;
    if (cards[i] === cards[other]) {
      found++;
      card(i).disabled = card(other).disabled = true;
      chime([76, 81]);
      status.textContent = "A matching pair!";
      if (found === pairs) {
        if (!recall(record()) || turns < Number(recall(record())))
          remember(record(), String(turns));
        status.textContent =
          turns === pairs
            ? "A perfect game!"
            : "All wrapped up in " + turns + " turns!";
        award("match");
        find("#reshuffle", body).focus({ preventScroll: true });
      } else {
        const next = Array.from(deck.querySelectorAll("button")).find(
          (b, j) => j > i && !b.disabled,
        );
        (next ?? find("button:enabled", deck)).focus({ preventScroll: true });
      }
    } else {
      status.textContent =
        "A " + cards[other] + " and a " + cards[i] + ". Try again!";
      locked = true;
      flipBack = window.setTimeout(() => {
        reveal(i, false);
        reveal(other, false);
        locked = false;
      }, 850);
    }
    score();
  }
  function reset() {
    clearTimeout(flipBack);
    found = turns = 0;
    locked = false;
    selected = null;
    cards = shuffle(pairs);
    difficulty.textContent = pairs === 6 ? "Try 8 pairs" : "Play 6 pairs";
    status.textContent = "Open two gifts at a time. Remember what’s inside!";
    deck.replaceChildren();
    cards.forEach((_, i) => {
      const button = document.createElement("button");
      button.onclick = () => flip(i);
      deck.append(button);
      reveal(i, false);
    });
    score();
  }
  difficulty.onclick = () => {
    pairs = pairs === 6 ? 8 : 6;
    reset();
  };
  find("#reshuffle", body).onclick = reset;
  signal.addEventListener("abort", () => clearTimeout(flipBack));
  reset();
}
