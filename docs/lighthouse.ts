import {
  animated,
  find,
  icon,
  panel,
  recall,
  remember,
  starBook,
  allStars,
} from "./ui";
import { chime } from "./sound";

// A nine-star constellation over the last page. Use the same coordinates
// for the canvas overlay and the printed keepsake, at any resolution.
const tau = 2 * Math.PI;
const finish = 4.8;
// Sample at near-equal distances around the heart, including its lower tip.
const positions = [0.1, 0.19, 0.29, 0.365, 0.5, 0.635, 0.71, 0.81, 0.9];
const clamp = (t: number) => Math.min(1, Math.max(0, t));
function heart(t: number) {
  return {
    x: 230 + 30 * Math.sin(t) ** 3,
    y:
      36 -
      1.52 *
        (13 * Math.cos(t) -
          5 * Math.cos(2 * t) -
          2 * Math.cos(3 * t) -
          Math.cos(4 * t)),
  };
}
function sparkle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
) {
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, 4 * size);
  glow.addColorStop(0, "#fffaab");
  glow.addColorStop(0.28, "#ffba3d81");
  glow.addColorStop(1, "#ff881100");
  ctx.fillStyle = glow;
  ctx.fillRect(-4 * size, -4 * size, 8 * size, 8 * size);
  ctx.fillStyle = "#ffe36b";
  ctx.fillRect(-size * 0.5, -size * 0.5, size, size);
  ctx.fillStyle = "#fffde0";
  ctx.fillRect(-size, -0.7, size * 2, 1.4);
  ctx.fillRect(-0.7, -size * 1.3, 1.4, size * 2.6);
  ctx.restore();
}
export function drawSignal(ctx: CanvasRenderingContext2D, t = finish) {
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  for (let i = 0; i < 9; i++) {
    const start = t - i * 0.105;
    if (start < 0) continue;
    if (start < 1.15) {
      const p = start / 1.15;
      sparkle(ctx, 195 + 104 * p, 108 - 36 * p - 63 * 4 * p * (1 - p), 2.4);
    }
  }
  if (t > 1) {
    const pulse = Math.max(0, 1 - Math.abs(t - 1.98));
    sparkle(ctx, 299, 72, 2 + 12 * pulse);
    // Reflected light on the waves below the tower.
    ctx.fillStyle = "#ffe494";
    for (let j = 0; j < 22; j++) {
      ctx.globalAlpha = pulse * (0.45 + 0.3 * Math.sin(t * 5 + j));
      ctx.fillRect(
        276 + Math.sin(j * 44 + t) * 12,
        96 + j * 1.8,
        2 + (j % 7),
        1,
      );
    }
    ctx.globalAlpha = 1;
  }
  if (t > 2.05) {
    ctx.strokeStyle = "rgba(255,222,112," + clamp((t - 3.4) / 1.15) * 0.8 + ")";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (let j = 0; j <= 128; j++) {
      const p = heart((j * tau) / 128);
      ctx.lineTo(p.x, p.y);
    }
    ctx.stroke();
    for (let i = 0; i < 9; i++) {
      const target = heart(positions[i] * tau);
      const start = t - 2.05 - i * 0.13;
      if (start < 0) continue;
      const p = 1 - (1 - clamp(start / 1.55)) ** 2;
      sparkle(
        ctx,
        299 + (target.x - 299) * p,
        72 + (target.y - 72) * p - 34 * 4 * p * (1 - p),
        3.7,
      );
    }
  }
  ctx.restore();
}

export function lighthouse() {
  if (!allStars()) return starBook();
  const { body, signal } = panel("A light across the sea", "lighthouse");
  body.innerHTML = `
    <div class="illustration"><canvas width="720" height="360" aria-label="Santa and Pip watch the lighthouse across the water."></canvas></div>
    <p role="status" id="answering"></p>
    <div class="row"><button class="action primary" id="signal"></button>
    <a class="action" id="keepsake" href="#keepsake" hidden>${icon("Mail")} Make a keepsake</a></div>`;
  const canvas = find<HTMLCanvasElement>("canvas", body);
  const ctx = canvas.getContext("2d")!;
  ctx.scale(2, 2);
  const send = find<HTMLButtonElement>("#signal", body);
  const response = find("#answering", body);
  const card = find("#keepsake", body);
  response.textContent =
    "Nine stars, one last delivery. Let the keeper at Zero, Lighthouse Lane know that everyone made it home.";
  send.innerHTML = icon("Sparkles") + " Signal the lighthouse";
  let frame = 0;
  function end() {
    remember("signal", "yes");
    response.textContent =
      "A light flashes back. “I counted nine stars,” says the keeper. “And one more holding the lantern. Merry Christmas!”";
    canvas.setAttribute(
      "aria-label",
      "The keeper has drawn a heart in the sky with your nine stars.",
    );
    card.hidden = false;
    send.disabled = false;
    send.classList.remove("primary");
    card.classList.add("primary");
    send.innerHTML = icon("RotateCcw") + " Replay";
    if (!signal.aborted) chime();
  }
  send.onclick = () => {
    card.hidden = true;
    send.disabled = true;
    send.textContent = "Signaling…";
    response.textContent =
      "Pip lifts the lantern high. Nine points of light sail out across the water.";
    const start = performance.now();
    function paint(now: number) {
      const t = animated() ? Math.min(finish, (now - start) / 1000) : finish;
      ctx.clearRect(0, 0, 360, 180);
      drawSignal(ctx, t);
      if (t >= finish) end();
      else frame = requestAnimationFrame(paint);
    }
    paint(start);
  };
  if (recall("signal") === "yes") card.hidden = false;
  signal.addEventListener("abort", () => cancelAnimationFrame(frame));
}
