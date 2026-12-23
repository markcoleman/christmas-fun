import { chime } from "../sound";
import { find, icon } from "../ui";

// The smudged spare label has no address. Run fixed predicates against the
// same manifest so a reader can compare the results without executing input.
const labels = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, null];
const rules = [
  { code: "Boolean(n)", keep: (n: number | null) => Boolean(n) },
  { code: "n >= 0", keep: (n: number | null) => Number(n) >= 0 },
  { code: "n !== null", keep: (n: number | null) => n !== null },
];
const text = {
  en: {
    title: "Fix Santa’s route",
    task: "Keep houses 0 through 9. Leave out the smudged label marked null. Which JavaScript rule works?",
    back: "Back to the book",
    results: [
      "9 of 10. JavaScript treats zero as false, so the lighthouse is missing.",
      "10 houses and a mystery stop! The comparison converts null to zero, so the smudged label sneaks in.",
      "10 of 10. You checked for a missing address and kept zero. The telescope is on its way!",
    ],
  },
  es: {
    title: "Arregla la ruta de Santa",
    task: "Incluye las casas del 0 al 9. Descarta la etiqueta borrosa marcada con null. ¿Qué regla de JavaScript funciona?",
    back: "Volver al cuento",
    results: [
      "9 de 10. JavaScript trata el cero como falso y el faro se queda fuera.",
      "¡10 casas y una parada misteriosa! La comparación convierte null en cero y se cuela la etiqueta borrosa.",
      "10 de 10. Solo descartaste la dirección que faltaba. ¡El telescopio ya va de camino al número cero!",
    ],
  },
};

export function fixRoute(
  book: HTMLElement,
  lang: "en" | "es",
  onReturn: () => void,
) {
  const copy = text[lang];
  const puzzle = document.createElement("div");
  puzzle.lang = lang;
  puzzle.className = "panel-content route-puzzle";
  book.after(puzzle);
  book.hidden = true;
  const title = find("#panel-name", book.parentElement!);
  title.textContent = copy.title;
  puzzle.innerHTML = `
    <div class="map-picture" aria-hidden="true"><div class="stops"></div></div>
    <p>${copy.task}</p>
    <div class="rules row"></div>
    <p class="reply" role="status"></p>
    <button class="quiet return">${icon("ArrowLeft", 17)}${copy.back}</button>`;
  const stops = find(".stops", puzzle);
  const reply = find(".reply", puzzle);
  const buttons = rules.map((rule, i) => {
    const button = document.createElement("button");
    button.className = "action";
    button.textContent = rule.code;
    button.onclick = () => {
      tryRule(i);
      reply.scrollIntoView({ block: "nearest" });
    };
    find(".rules", puzzle).append(button);
    return button;
  });
  function tryRule(i: number) {
    const { keep } = rules[i];
    const solved = labels.every((n) => keep(n) === (n !== null));
    buttons.forEach((b, n) => b.setAttribute("aria-pressed", String(n === i)));
    stops.replaceChildren(
      ...labels.map((n) => {
        const badge = document.createElement("span");
        badge.textContent = String(n);
        badge.classList.toggle("included", keep(n));
        return badge;
      }),
    );
    reply.classList.toggle("correct", solved);
    reply.textContent = copy.results[i];
    if (solved) chime();
  }
  tryRule(0);
  buttons[0].focus();
  find(".return", puzzle).onclick = () => {
    puzzle.remove();
    book.hidden = false;
    onReturn();
  };
}
