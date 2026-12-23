import { find, icon, recall, remember } from "./ui";
import { sprite } from "./sprites";

const colors = [
  ["Eraser", "#f2e8cd"],
  ["Cranberry", "#d32647"],
  ["Pine", "#128069"],
  ["Gold", "#ffb400"],
  ["Ice", "#4cbce4"],
  ["Blueberry", "#323984"],
  ["Plum", "#924ac2"],
  ["Snow", "#ffffff"],
];
const size = 9;
const blank = "0".repeat(size * size);
const heart = [
  "000000000",
  "001101100",
  "017111110",
  "011111110",
  "001111100",
  "000111000",
  "000010000",
  "000000000",
  "000000000",
].join("");
function saved() {
  const data = recall("stamp");
  return data && /^[0-7]{81}$/.test(data) ? data : blank;
}

export function printStamp(ctx: CanvasRenderingContext2D) {
  const data = saved();
  if (data === blank) {
    ctx.drawImage(sprite("mail"), 1050, 784, 96, 72);
    return;
  }
  ctx.save();
  ctx.translate(1046, 767);
  ctx.fillStyle = "#243461";
  ctx.fillRect(0, 0, 112, 112);
  ctx.fillStyle = "#fff8df";
  for (let i = 0; i < 112; i += 14) {
    ctx.fillRect(i + 4, 0, 6, 4);
    ctx.fillRect(i + 4, 108, 6, 4);
    ctx.fillRect(0, i + 4, 4, 6);
    ctx.fillRect(108, i + 4, 4, 6);
  }
  for (let i = 0; i < data.length; i++) {
    ctx.fillStyle = colors[Number(data[i])][1];
    ctx.fillRect(11 + (i % size) * 10, 11 + Math.floor(i / size) * 10, 10, 10);
  }
  ctx.restore();
}

export function stampStudio(dialog: HTMLDialogElement, draw: () => void) {
  const content = find(".panel-content", dialog);
  const title = find("#panel-name", dialog);
  const edit = find("#edit-stamp", content);
  const original = title.textContent;
  const editor = document.createElement("div");
  editor.className = "stamp-editor";
  editor.hidden = true;
  dialog.append(editor);
  editor.innerHTML = `
    <div class="drawing" role="group" aria-label="Nine by nine stamp"></div>
    <div class="supplies">
      <p>Pick a color and draw on the squares. You can also use the arrow keys and Space.</p>
      <div class="paint" role="group" aria-label="Colors"></div>
      <div class="row">
        <button id="undo" class="quiet">${icon("Undo2", 17)} Undo</button>
        <button id="clear" class="quiet">Clear</button>
      </div>
      <div class="row">
        <button id="apply" class="action primary">Use stamp</button>
        <button id="cancel" class="action">Cancel</button>
      </div>
      <small>Save an empty stamp to use the envelope again.</small>
    </div>`;
  const grid = find(".drawing", editor);
  const undo = find<HTMLButtonElement>("#undo", editor);
  const past: string[] = [];
  let drawing = blank;
  let selected = 1;
  let stroke: number | undefined;
  let active = 0;

  const palette = colors.map(([name, value], i) => {
    const button = document.createElement("button");
    button.setAttribute("aria-label", name);
    button.title = name;
    button.style.background = value;
    if (i === 0) button.innerHTML = icon("Eraser", 16);
    button.onclick = () => choose(i);
    find(".paint", editor).append(button);
    return button;
  });
  function choose(i: number) {
    selected = i;
    palette.forEach((b, j) => b.setAttribute("aria-pressed", String(i === j)));
  }
  const cells = Array.from({ length: size * size }, (_, i) => {
    const button = document.createElement("button");
    button.dataset.pos = String(i);
    // Pointer strokes are handled on the grid. Keep keyboard and assistive clicks.
    button.onclick = (event) => {
      if (event.detail === 0) paint(i, true);
    };
    grid.append(button);
    return button;
  });

  function refresh() {
    cells.forEach((b, i) => {
      const [name, value] = colors[Number(drawing[i])];
      b.style.background = value;
      b.tabIndex = i === active ? 0 : -1;
      const coord = "ABCDEFGHI"[i % size] + (Math.floor(i / size) + 1);
      b.setAttribute(
        "aria-label",
        coord + ", " + (name === "Eraser" ? "blank" : name),
      );
    });
    undo.disabled = !past.length;
    find("#apply", editor).textContent =
      drawing === blank ? "Use envelope" : "Use stamp";
  }
  function checkpoint() {
    past.push(drawing);
    if (past.length > 48) past.shift();
  }
  function paint(i: number, save: boolean) {
    if (drawing[i] === String(selected)) return;
    if (save) checkpoint();
    drawing = drawing.slice(0, i) + selected + drawing.slice(i + 1);
    refresh();
  }
  function drawAt(e: PointerEvent) {
    const box = grid.getBoundingClientRect();
    const x = Math.floor(((e.clientX - box.left) * size) / box.width);
    const y = Math.floor(((e.clientY - box.top) * size) / box.height);
    if (x < 0 || y < 0 || x >= size || y >= size) return;
    active = y * size + x;
    paint(active, false);
  }
  grid.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    grid.setPointerCapture(e.pointerId);
    stroke = e.pointerId;
    checkpoint();
    drawAt(e);
  };
  grid.onpointermove = (e) => {
    if (e.pointerId === stroke) drawAt(e);
  };
  grid.onlostpointercapture = () => {
    stroke = undefined;
  };
  grid.onkeydown = (e) => {
    const i = Number((e.target as HTMLButtonElement).dataset.pos);
    const steps: Record<string, number> = {
      ArrowUp: -size,
      ArrowDown: size,
      ArrowLeft: -1,
      ArrowRight: 1,
    };
    if (!(e.key in steps)) return;
    e.preventDefault();
    active = Math.max(0, Math.min(cells.length - 1, i + steps[e.key]));
    refresh();
    cells[active].focus();
  };
  undo.onclick = () => {
    drawing = past.pop() ?? drawing;
    refresh();
  };
  find("#clear", editor).onclick = () => {
    checkpoint();
    drawing = blank;
    refresh();
  };

  function toggle(open: boolean) {
    content.hidden = open;
    editor.hidden = !open;
    dialog.classList.toggle("editing", open);
    title.textContent = open ? "Design a stamp" : original;
    dialog.scrollTop = 0;
    if (open) cells[0].focus({ preventScroll: true });
    else edit.focus({ preventScroll: true });
  }
  edit.onclick = () => {
    drawing = saved() === blank ? heart : saved();
    past.length = 0;
    active = 0;
    choose(1);
    refresh();
    toggle(true);
  };
  find("#apply", editor).onclick = () => {
    remember("stamp", drawing);
    toggle(false);
    draw();
  };
  find("#cancel", editor).onclick = () => toggle(false);
}
