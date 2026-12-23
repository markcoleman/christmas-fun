import {
  BookOpen,
  House,
  Gamepad2,
  MapPinned,
  MicVocal,
  Volume2,
  VolumeX,
  Snowflake,
  X,
  Menu,
  Dices,
  ChevronRight,
  ChevronLeft,
  ArrowLeft,
  Play,
  Pause,
  RotateCcw,
  CodeXml,
  Mail,
  Sparkles,
  Check,
  Lightbulb,
  Download,
  Share2,
  Shuffle,
  CloudCheck,
  Stamp,
  Undo2,
  Eraser,
  createElement,
  type IconNode,
} from "lucide";
import { pixel } from "./sprites";
import { chime, playTheme, setSound, soundOn } from "./sound";
import "@fontsource/jersey-10/latin-400.css";
import "@fontsource-variable/nunito/wght.css";
import "./main.css";

const icons = {
  BookOpen,
  House,
  Gamepad2,
  MapPinned,
  MicVocal,
  Volume2,
  VolumeX,
  Snowflake,
  X,
  Menu,
  Dices,
  ChevronRight,
  ChevronLeft,
  ArrowLeft,
  Play,
  Pause,
  RotateCcw,
  CodeXml,
  Mail,
  Sparkles,
  Check,
  Lightbulb,
  Download,
  Share2,
  Shuffle,
  CloudCheck,
  Stamp,
  Undo2,
  Eraser,
};
export function icon(name: keyof typeof icons, size = 20) {
  return createElement(icons[name] as IconNode, {
    width: size,
    height: size,
    "aria-hidden": "true",
    "stroke-width": 2.2,
  }).outerHTML;
}

export function find<T extends HTMLElement = HTMLElement>(
  selector: string,
  root: ParentNode = document,
) {
  const el = root.querySelector<T>(selector);
  if (!el) throw new Error("Missing element " + selector);
  return el;
}

const memory = new Map<string, string>();
const prefix = "north-pole-2026.";
export function remember(key: string, value: string) {
  memory.set(key, value);
  try {
    localStorage.setItem(prefix + key, value);
  } catch {
    /* Session-only in private browsers. */
  }
}
export function recall(key: string) {
  try {
    return localStorage.getItem(prefix + key) ?? memory.get(key);
  } catch {
    return memory.get(key);
  }
}

const achievements = {
  gift: ["Good tidings", "Open your daily gift.", "./#gift"],
  dash: ["Air mail", "Collect 10 gifts in one Sleigh Dash.", "./#dash"],
  match: ["Perfect pair", "Finish a round of Gift Match.", "./#match"],
  lights: ["Bright idea", "Light the tree on level 3.", "./#lights"],
  card: ["Postmaster", "Save or share a postcard.", "./#card"],
  story: ["Night reader", "Reach the end of the story.", "./#story"],
  flight: [
    "World traveler",
    "Follow the route back to the North Pole.",
    "santa-tracker.html",
  ],
  carol: ["Carol singer", "Finish a song in either mode.", "karaoke.html"],
  secret: ["Frosty friend", "Say hello to the snowman in the village.", "./"],
};
type Achievement = keyof typeof achievements;
const ids = Object.keys(achievements) as Achievement[];
const earned = (id: Achievement) => recall("star." + id) === "yes";
export function allStars() {
  return ids.every(earned);
}
function starCount() {
  const total = ids.filter(earned).length;
  const button = find("#stars");
  button.innerHTML =
    pixel("star", 23) +
    `<span>${total}<span class="slash"> / </span>${ids.length}</span>`;
  button.setAttribute(
    "aria-label",
    `My stars, ${total} / ${ids.length} earned`,
  );
  button.classList.toggle("complete", total === ids.length);
  button.title =
    total === ids.length ? "Your lighthouse surprise is ready" : "My stars";
}
export function award(id: Achievement) {
  if (earned(id)) return;
  remember("star." + id, "yes");
  starCount();
  chime();
  toast(
    allStars()
      ? "All nine stars! Open My stars for a surprise."
      : "Star earned · " + achievements[id][0],
  );
}
export function starBook() {
  const { body, close } = panel("My stars", "achievements");
  const count = ids.filter(earned).length;
  body.innerHTML = `<p>${count === ids.length ? "Nine stars! The keeper at Zero, Lighthouse Lane is waiting for your signal." : `You found ${count} of ${ids.length} stars. Collect all nine to send a signal to the lighthouse.`}</p>
  ${count === ids.length ? '<a class="action primary" href="./#signal">' + icon("Sparkles") + " Visit the lighthouse</a>" : ""}
  <div class="star-list">${ids
    .map((id) => {
      const [name, goal, link] = achievements[id];
      return `<a href="${link}" class="star-item ${earned(id) ? "earned" : ""}">${pixel("star", 29)}
    <span><strong>${name}</strong><small>${goal}</small></span>
    ${earned(id) ? '<span class="sr-only">Earned</span>' + icon("Check") : icon("ChevronRight")}</a>`;
    })
    .join("")}</div><small>Progress stays in this browser.</small>`;
  body
    .querySelectorAll("a")
    .forEach((el) => el.addEventListener("click", () => close()));
}

let timer: number;
export function toast(message: string) {
  const bubble = find("#notice");
  (document.querySelector("dialog[open]") || document.body).append(bubble);
  bubble.textContent = message;
  bubble.hidden = false;
  clearTimeout(timer);
  timer = window.setTimeout(() => {
    bubble.hidden = true;
  }, 3100);
}

export function panel(title: string, style = "") {
  document.querySelector<HTMLDialogElement>("dialog[open]")?.close();
  const dialog = document.createElement("dialog");
  dialog.setAttribute("aria-labelledby", "panel-name");
  document.body.append(dialog);
  dialog.className = style;
  dialog.innerHTML = `<header class="panel-top"><h2 id="panel-name"></h2><button type="button" class="round close" aria-label="Close">${icon("X")}</button></header><div class="panel-content"></div>`;
  find("#panel-name", dialog).textContent = title;
  const body = find(".panel-content", dialog);
  const close = () => dialog.close();
  find(".close", dialog).onclick = close;
  dialog.onclick = (e) => {
    if (e.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (
      e.clientX < bounds.left ||
      e.clientX > bounds.right ||
      e.clientY < bounds.top ||
      e.clientY > bounds.bottom
    )
      close();
  };
  const lifetime = new AbortController();
  const { signal } = lifetime;
  dialog.addEventListener(
    "close",
    () => {
      lifetime.abort();
      if (dialog.contains(find("#notice")))
        document.body.append(find("#notice"));
      dialog.remove();
      if (!document.querySelector("dialog[open]"))
        document.body.classList.remove("in-panel");
    },
    { once: true },
  );
  document.body.classList.add("in-panel");
  dialog.showModal();
  dialog.scrollTop = 0;
  return { body, close, signal, dialog };
}

const reduce = matchMedia("(prefers-reduced-motion: reduce)");
export function animated() {
  const preference = recall("motion");
  return preference ? preference === "yes" : !reduce.matches;
}
export function updateMotion() {
  const btn = find("#motion");
  btn.setAttribute("aria-pressed", String(animated()));
  btn.title = animated()
    ? "Pause snow and animations"
    : "Turn on snow and animations";
  document.documentElement.classList.toggle("still", !animated());
  document.dispatchEvent(new Event("snowchange"));
}
export function toggleAudio() {
  const enabled = setSound(!soundOn());
  const btn = find("#sound");
  btn.setAttribute("aria-pressed", String(enabled));
  btn.innerHTML = icon(enabled ? "Volume2" : "VolumeX");
  btn.title = enabled ? "Mute sound" : "Turn on sound";
  if (!window.AudioContext) toast("Audio isn’t available in this browser.");
  document.dispatchEvent(new Event("soundchange"));
}

export function layout(page: "Village" | "Santa Tracker" | "Karaoke") {
  const links = [
    ["Village", "House", "./"],
    ["Arcade", "Gamepad2", "./#arcade"],
    ["Santa Tracker", "MapPinned", "santa-tracker.html"],
    ["Karaoke", "MicVocal", "karaoke.html"],
    ["Storybook", "BookOpen", "./#story"],
  ] as const;
  document.body.insertAdjacentHTML(
    "afterbegin",
    `
  <a class="skip" href="#main">Skip to content</a>
  <header class="top"><div class="toolbar">
    <a class="logo" href="./">${pixel("santa", 40)}North Pole</a>
    <nav id="menu" aria-label="Main">${links
      .map(
        ([name, glyph, url]) =>
          `<a href="${url}" ${name === page ? 'aria-current="page"' : ""}>${icon(glyph, 18)}${name}</a>`,
      )
      .join("")}</nav>
    <div class="controls">
      <button id="stars" title="My stars"></button>
      <button class="round" id="sound" aria-label="Sound" title="Turn on sound" aria-pressed="false">${icon("VolumeX")}</button>
      <button class="round" id="motion" aria-label="Snow and animations">${icon("Snowflake")}</button>
      <button class="round" id="menu-button" aria-expanded="false" aria-controls="menu" aria-label="Menu">${icon("Menu")}</button>
    </div>
  </div></header>`,
  );
  document.body.insertAdjacentHTML(
    "beforeend",
    `
    <footer><div class="wrap">
    <span>${pixel("tree", 23)} Christmas Fun · 2026</span>
    <small hidden id="offline">${icon("CloudCheck", 17)} Ready offline</small>
    <a href="https://github.com/markcoleman/christmas-fun#readme">${icon("CodeXml", 16)} GitHub</a>
    <a href="https://github.com/markcoleman/christmas-fun/releases">Releases</a>
    ${import.meta.env.PROD ? '<a href="./licenses.txt">Credits</a>' : ""}
    </div></footer>

    <div id="notice" role="status" hidden></div>`,
  );
  starCount();
  // A short celebration should never cover the visitor's next choice.
  const dismiss = () => {
    const bubble = find("#notice");
    if (bubble.hidden) return;
    clearTimeout(timer);
    bubble.hidden = true;
  };
  document.addEventListener("pointerdown", dismiss, true);
  document.addEventListener("keydown", dismiss, true);
  window.addEventListener("pageshow", starCount);
  window.addEventListener("storage", (event) => {
    if (!event.key || event.key.startsWith(prefix + "star.")) starCount();
  });
  updateMotion();
  reduce.addEventListener("change", updateMotion);
  find("#stars").onclick = starBook;
  find("#motion").onclick = () => {
    remember("motion", animated() ? "no" : "yes");
    updateMotion();
  };
  find("#sound").onclick = toggleAudio;
  playTheme(page === "Village");
  const menuButton = find("#menu-button");
  const menu = find("#menu");
  function showMenu(open: boolean) {
    if (!open && menu.contains(document.activeElement))
      menuButton.focus({ preventScroll: true });
    menu.classList.toggle("open", open);
    menuButton.setAttribute("aria-expanded", String(open));
    menuButton.innerHTML = icon(open ? "X" : "Menu");
  }
  menuButton.onclick = () => {
    const open = !menu.classList.contains("open");
    showMenu(open);
    if (open) find("a", menu).focus({ preventScroll: true });
  };
  document.addEventListener("click", (e) => {
    // Opening replaces the icon under the pointer. Its original event path
    // still includes the button after the old SVG has left the DOM.
    if (
      menu.classList.contains("open") &&
      !e.composedPath().includes(menuButton)
    )
      showMenu(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && menu.classList.contains("open")) {
      showMenu(false);
      menuButton.focus();
    }
  });
}

if (import.meta.env.PROD && "serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    void navigator.serviceWorker
      .register("./sw.js")
      .then(() => navigator.serviceWorker.ready)
      .then(() => {
        find("#offline").hidden = false;
      })
      .catch(() => {
        // Offline storage may be unavailable in private browsing.
      });
  });
}
