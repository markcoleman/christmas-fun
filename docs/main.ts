import {
  generateJoke,
  randomTrivia,
  suggestActivity,
  getCountdown,
  triviaSource,
} from "../src/shared/spirit-generator";
import { flightAt, holidayClock } from "../src/shared/season";
import { layout, find, icon, award, toast, allStars } from "./ui";
import { snow } from "./weather";
import { pixel, type Sprite } from "./sprites";
import "./village.css";

layout("Village");
snow();
document.querySelectorAll<HTMLElement>("[data-pixel]").forEach((el) => {
  el.insertAdjacentHTML(
    "afterbegin",
    pixel(el.dataset.pixel as Sprite, el.tagName === "H2" ? 38 : 25),
  );
});
find("h1").insertAdjacentHTML("afterbegin", pixel("hat", 62));
find("#random").insertAdjacentHTML("afterbegin", icon("Dices", 18));
document
  .querySelectorAll(".caption")
  .forEach((el) =>
    el.insertAdjacentHTML(
      "beforeend",
      '<span class="play">' + icon("Play", 18) + "</span>",
    ),
  );
const games = ["dash", "match", "lights"];
find("#random").onclick = () => {
  location.hash = games[Math.floor(Math.random() * games.length)];
};
find("#snowman").onclick = () => {
  const complete = allStars();
  award("secret");
  if (complete) toast("Pip waves at the light on the horizon.");
  else if (!allStars())
    toast("You found Pip! He’s been waiting all winter for a hug.");
};

function update() {
  const clock = holidayClock();
  const flight = flightAt();
  find(".flyby").title =
    flight.phase === "flying"
      ? "Follow Santa to " + flight.next?.city
      : flight.phase === "home"
        ? "Replay Santa’s flight"
        : "Preview Santa’s flight";
  const timer = find(".clock");
  timer.hidden = clock.celebrating;
  const caption =
    clock.holiday === "New Year" ? "Until New Year" : "December 2026";
  const edition = find("#season");
  if (edition.textContent !== caption) edition.textContent = caption;
  timer.setAttribute("aria-label", "Countdown to " + clock.holiday);
  find("#greeting").hidden = !clock.celebrating;
  for (const part of ["days", "hours", "minutes", "seconds"] as const) {
    const next = String(clock[part]).padStart(2, "0");
    const target = find("#" + part);
    if (target.textContent !== next) target.textContent = next;
    const label =
      { days: "Day", hours: "Hour", minutes: "Min", seconds: "Sec" }[part] +
      (clock[part] === 1 ? "" : "s");
    if (target.nextElementSibling?.textContent !== label)
      target.nextElementSibling!.textContent = label;
  }
  const { days, hours, minutes, seconds } = getCountdown();
  find("#new-year-title").textContent =
    "Countdown to " + (new Date().getFullYear() + 1);
  find("#new-year").textContent = `${days}d ${hours}h ${minutes}m ${seconds}s`;
}
update();
setInterval(update, 1000);
const kinds = {
  joke: generateJoke,
  trivia: randomTrivia,
  activity: suggestActivity,
};
const output = find("#surprise");
let lastSurprise = "";
function show(kind: keyof typeof kinds) {
  let next = kinds[kind]();
  for (let i = 0; i < 8 && next === lastSurprise; i++) next = kinds[kind]();
  lastSurprise = next;
  output.textContent = next;
  const source = triviaSource(next);
  if (source) {
    const link = document.createElement("a");
    link.href = source.url;
    link.textContent = source.name;
    output.append(" ", link);
  }
  document.querySelectorAll<HTMLElement>("[data-kind]").forEach((button) => {
    button.setAttribute("aria-pressed", String(kind === button.dataset.kind));
  });
}
document.querySelectorAll<HTMLElement>("[data-kind]").forEach((button) => {
  button.onclick = () => show(button.dataset.kind as keyof typeof kinds);
});
show("joke");

import { dash } from "./games/dash";
import { match } from "./games/match";
import { lights } from "./games/lights";
import { gift } from "./gift";
import { postcard } from "./postcard";
import { storybook } from "./storybook";
import { lighthouse } from "./lighthouse";
import "./games/games.css";
import "./activities.css";

const destinations = new Map([
  ["#dash", dash],
  ["#match", match],
  ["#lights", lights],
  ["#gift", gift],
  ["#card", postcard],
  ["#story", storybook],
  ["#signal", lighthouse],
  ["#keepsake", () => postcard(true)],
]);
function route() {
  const hash = location.hash;
  const open = destinations.get(hash);
  document.querySelector<HTMLDialogElement>("dialog[open]")?.close();
  if (typeof open !== "function") return;
  open();
  const dialog = find("dialog[open]");
  dialog.addEventListener(
    "close",
    () => {
      if (location.hash === hash)
        history.replaceState(null, "", location.pathname + location.search);
    },
    { once: true },
  );
}
window.addEventListener("hashchange", route);
route();
