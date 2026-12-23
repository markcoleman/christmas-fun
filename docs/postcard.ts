import village from "./art/village.webp";
import story from "./art/story.webp";
import games from "./art/games.webp";
import { allStars, award, find, icon, panel, recall, toast } from "./ui";
import { drawSignal } from "./lighthouse";
import { printStamp, stampStudio } from "./stamp";
import { sprite } from "./sprites";

const designs = [
  { name: "Village", src: village, x: 0, y: 0, w: 1774, h: 887 },
  { name: "Lighthouse", src: story, x: 728, y: 728, w: 716, h: 354 },
  { name: "Sleigh", src: games, x: 0, y: 0, w: 1024, h: 508 },
  { name: "Fireplace", src: games, x: 0, y: 514, w: 1024, h: 507 },
];

export function postcard(keepsake = false) {
  const scenes = designs.slice();
  const unlocked = allStars() && recall("signal") === "yes";
  if (unlocked) scenes.push({ ...scenes[1], name: "Starlight" });
  const { body, signal, dialog } = panel(
    "North Pole Post Office",
    "post-office",
  );
  body.innerHTML = `<canvas id="card-preview" role="img" aria-label="Your postcard" width="1200" height="900"></canvas>
    <div class="letter">
    <div class="row designs"></div>
    <div class="addresses">
      <label>To <input maxlength="30" id="recipient" placeholder="Their name"></label>
      <label>From <input maxlength="30" id="sender" placeholder="Your name"></label>
    </div>
    <label>Message <input maxlength="70" id="message" value="Merry Christmas!"></label>
    <div class="row">
      <button class="action primary" id="save" disabled>${icon("Download", 18)} Save PNG</button>
      <button class="action" id="edit-stamp">${icon("Stamp", 18)} Draw stamp</button>
      <button class="action" id="share" hidden>${icon("Share2", 18)} Share</button>
    </div>
    <small>Your stamp stays in this browser. Only you can share the card.</small></div>`;
  const canvas = find<HTMLCanvasElement>("#card-preview", body);
  const ctx = canvas.getContext("2d")!;
  const save = find<HTMLButtonElement>("#save", body);
  const share = find<HTMLButtonElement>("#share", body);
  const recipient = find<HTMLInputElement>("#recipient", body);
  const sender = find<HTMLInputElement>("#sender", body);
  const message = find<HTMLInputElement>("#message", body);
  let source: HTMLImageElement;
  let index = 0;
  let ready = false;
  let revision = 0;
  let file: File | null = null;
  const choices = scenes.map((scene, i) => {
    const btn = document.createElement("button");
    btn.className = "quiet";
    btn.textContent = scene.name;
    btn.onclick = () => select(i);
    find(".designs", body).append(btn);
    return btn;
  });
  function draw() {
    if (!ready || signal.aborted) return;
    const { x, y, w, h } = scenes[index];
    ctx.fillStyle = "#fff8df";
    ctx.fillRect(0, 0, 1200, 900);
    ctx.drawImage(source, x, y, w, h, 18, 18, 1164, 582);
    if (scenes[index].name === "Starlight") {
      ctx.save();
      ctx.translate(18, 18);
      ctx.scale(1164 / 360, 582 / 180);
      drawSignal(ctx);
      ctx.restore();
    }
    ctx.textAlign = "center";
    ctx.fillStyle = "#a22136";
    ctx.font = "900 34px 'Nunito Variable',sans-serif";
    ctx.fillText(
      recipient.value.trim()
        ? "Dear " + recipient.value.trim() + ","
        : "A note from the North Pole",
      600,
      662,
      1040,
    );
    ctx.fillStyle = "#131b42";
    ctx.font = "400 84px 'Jersey 10',monospace";
    const note = message.value.trim() || "Merry Christmas!";
    canvas.setAttribute(
      "aria-label",
      [
        scenes[index].name + " postcard",
        recipient.value.trim(),
        note,
        sender.value.trim(),
      ]
        .filter(Boolean)
        .join(". "),
    );
    const center = Math.round(note.length / 2);
    const spaces = Array.from(note.matchAll(/\s/g), (m) => m.index);
    const nearest = spaces.sort(
      (a, b) => Math.abs(a - center) - Math.abs(b - center),
    )[0];
    if (ctx.measureText(note).width > 1050 && nearest !== undefined) {
      ctx.font = "400 65px 'Jersey 10', monospace";
      ctx.fillText(note.slice(0, nearest), 600, 734, 1060);
      ctx.fillText(note.slice(nearest + 1), 600, 789, 1060);
    } else ctx.fillText(note, 600, 765, 1060);
    ctx.font = "850 32px 'Nunito Variable',sans-serif";
    ctx.fillStyle = "#1b6057";
    ctx.fillText(
      sender.value.trim() ? "From " + sender.value.trim() : "Christmas 2026",
      600,
      849,
      895,
    );
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(sprite("tree"), 55, 765, 75, 95);
    printStamp(ctx);
    ctx.imageSmoothingEnabled = true;
    file = null;
    save.disabled = share.disabled = true;
    const current = ++revision;
    canvas.toBlob((blob) => {
      if (signal.aborted || current !== revision) return;
      if (!blob) {
        toast("This browser couldn’t save a postcard.");
        return;
      }
      file = new File([blob], "north-pole-2026.png", { type: "image/png" });
      save.disabled = share.disabled = false;
      share.hidden = !navigator.canShare?.({ files: [file] });
    });
  }
  async function select(i: number) {
    const current = ++revision;
    ready = false;
    save.disabled = share.disabled = true;
    index = i;
    choices.forEach((b, n) =>
      b.setAttribute("aria-pressed", String(n === index)),
    );
    // Reusing an image while changing src can resolve decode() against the
    // previous scene. Only publish this request's image when it has loaded.
    const image = new Image();
    const loaded = new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = reject;
      image.src = scenes[i].src;
    });
    try {
      await Promise.all([
        loaded,
        document.fonts.load('400 84px "Jersey 10"'),
        document.fonts.load('900 34px "Nunito Variable"'),
      ]);
      if (current !== revision || signal.aborted) return;
      source = image;
      ready = true;
      draw();
    } catch {
      if (current === revision && !signal.aborted)
        toast("Picture unavailable. Pick another scene.");
    }
  }
  stampStudio(dialog, draw);
  body.oninput = draw;
  save.onclick = () => {
    if (!file) return;
    const link = document.createElement("a");
    link.download = file.name;
    link.href = URL.createObjectURL(file);
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 30000);
    award("card");
  };
  share.onclick = async () => {
    if (!file) return;
    try {
      await navigator.share({ title: "Christmas Fun", files: [file] });
      award("card");
    } catch (error) {
      if ((error as Error).name !== "AbortError")
        toast("Couldn’t share. Save the PNG instead.");
    }
  };
  if (unlocked && keepsake)
    message.value =
      "A light in the window, a wish in the stars. Merry Christmas!";
  void select(unlocked && keepsake ? scenes.length - 1 : 0);
}
