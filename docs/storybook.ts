import english from "../story.en.json";
import spanish from "../story.es.json";
import reading from "./art/lighthouse.mp3";
import { award, find, icon, panel, recall, remember, toast } from "./ui";
import { playTheme } from "./sound";
import { fixRoute } from "./games/route";

// Cue points sit inside the quiet gaps between stanzas in the English recording.
const cues = [0, 16.25, 33.2, 51.25, 69.25, 86.25];
const illustrations = {
  en: [
    "Santa looks up from his desk toward the frosted window.",
    "Pip holds a little red box outside in the snow.",
    "A blue map shows nine little houses in a row.",
    "Pip and Santa peer at the code together.",
    "The keeper smiles as she lifts a brass telescope out of the box.",
    "Santa and Pip watch a lighthouse beam sweep across the water.",
  ],
  es: [
    "Santa levanta la vista hacia la ventana helada.",
    "Afuera, en la nieve, Pip lleva una cajita roja.",
    "Un mapa azul muestra nueve casitas en fila.",
    "Pip y Santa miran juntos el código.",
    "La farera sonríe al sacar el telescopio de latón de la caja.",
    "Santa y Pip ven cómo la luz del faro cruza el mar.",
  ],
};
export function storybook() {
  const { dialog, body, signal } = panel("Zero, Lighthouse Lane", "storybook");
  body.innerHTML = `
    <div class="row language">
      <button class="quiet" lang="en" id="en">English</button>
      <button class="quiet" lang="es" id="es">Español</button>
      <button class="quiet" id="listen"></button>
    </div>
    <div class="illustration" role="img"></div>
    <div class="verse" aria-live="polite"></div>
    <div class="row book-steps">
      <button class="round" id="previous">${icon("ChevronLeft")}</button>
      <span id="page-count"></span>
      <button class="action primary" id="turn"></button>
    </div>
    <button class="quiet" id="debug-route" hidden></button>`;
  const reader = new Audio();
  reader.preload = "none";
  reader.src = reading;
  const saved = Number(recall("page"));
  let page =
    Number.isInteger(saved) && saved > 0 && saved < cues.length - 1 ? saved : 0;
  let es = recall("language") === "es";
  const listen = find("#listen", body);
  const previous = find<HTMLButtonElement>("#previous", body);
  const next = find("#turn", body);
  const debug = find("#debug-route", body);
  debug.onclick = () => {
    reader.pause();
    fixRoute(body, es ? "es" : "en", () => {
      drawPage();
      debug.focus();
    });
    dialog.scrollTop = 0;
  };
  const verse = find(".verse", body);
  const illustration = find(".illustration", body);
  const title = find("#panel-name", dialog);
  function drawPage() {
    remember("page", String(page));
    const last = page === cues.length - 1;
    const lang = es ? "es" : "en";
    debug.hidden = !last;
    debug.lang = lang;
    debug.innerHTML =
      icon("CodeXml") + (es ? "Reto de código" : "Try the coding puzzle");
    title.lang = lang;
    title.textContent = es
      ? "Calle del Faro, número cero"
      : "Zero, Lighthouse Lane";
    find("#en", body).setAttribute("aria-pressed", String(!es));
    find("#es", body).setAttribute("aria-pressed", String(es));
    listen.hidden = es;
    illustration.lang = lang;
    illustration.setAttribute("aria-label", illustrations[lang][page]);
    illustration.style.backgroundPosition =
      (page % 2 ? "99%" : "1%") + " " + [1, 50, 99][Math.floor(page / 2)] + "%";
    verse.lang = lang;
    verse.textContent = (es ? spanish : english)
      .filter((line) => line.page === page + 1)
      .map((line) => line.text.trim())
      .join("\n");
    find("#page-count", body).textContent = page + 1 + " / " + cues.length;
    previous.disabled = page === 0;
    previous.setAttribute(
      "aria-label",
      es ? "Página anterior" : "Previous page",
    );
    next.lang = lang;
    next.innerHTML = last
      ? (es ? "Leer de nuevo" : "Read again") + icon("RotateCcw", 18)
      : (es ? "Siguiente" : "Next") + icon("ChevronRight", 18);
    if (last) award("story");
  }
  function turn(n: number) {
    page = n;
    reader.currentTime = cues[n];
    drawPage();
  }
  function selectLanguage(spanish: boolean) {
    es = spanish;
    reader.pause();
    remember("language", es ? "es" : "en");
    turn(page);
  }
  find("#en", body).onclick = () => selectLanguage(false);
  find("#es", body).onclick = () => selectLanguage(true);
  next.onclick = () => turn((page + 1) % cues.length);
  previous.onclick = () => turn(page - 1);
  dialog.addEventListener("keydown", (e) => {
    if (body.hidden) return;
    if (e.key === "ArrowLeft" && page > 0) previous.click();
    if (e.key === "ArrowRight") next.click();
  });
  function audioState() {
    listen.innerHTML = reader.paused
      ? icon("Volume2", 17) + " Listen"
      : icon("Pause", 17) + " Pause";
    playTheme(reader.paused);
  }
  listen.onclick = async () => {
    if (!reader.paused) {
      reader.pause();
      return;
    }
    if (reader.ended || reader.currentTime === 0)
      reader.currentTime = cues[page];
    try {
      await reader.play();
    } catch {
      if (!signal.aborted)
        toast("Audio unavailable. You can still turn the pages.");
    }
  };
  reader.ontimeupdate = () => {
    if (reader.paused) return;
    const n = cues.filter((time) => time <= reader.currentTime).length - 1;
    if (n !== page) {
      page = n;
      drawPage();
    }
  };
  reader.onpause = reader.onplay = audioState;
  document.addEventListener(
    "visibilitychange",
    () => {
      if (document.hidden) reader.pause();
    },
    { signal },
  );
  signal.addEventListener("abort", () => {
    reader.onpause = reader.onplay = reader.ontimeupdate = null;
    reader.pause();
    reader.removeAttribute("src");
    reader.load();
    playTheme(true);
  });
  audioState();
  drawPage();
}
