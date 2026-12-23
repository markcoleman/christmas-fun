import {
  award,
  animated,
  find,
  icon,
  panel,
  recall,
  remember,
  toggleAudio,
} from "../ui";
import { paintSleigh, pixel, sprite } from "../sprites";
import { chime, soundOn, tone } from "../sound";
import { Dash, lanes, runSeconds, type Drop } from "./flight";

function skyline(ctx: CanvasRenderingContext2D, t: number) {
  const sky = ctx.createLinearGradient(0, 0, 0, 180);
  sky.addColorStop(0, "#0b174a");
  sky.addColorStop(0.6, "#274c93");
  sky.addColorStop(1, "#9a80dd");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 360, 180);
  for (let i = 1; i <= 90; i++) {
    const x = 360 - ((i * 257 + t * (6 + (i % 4))) % 360);
    const y = (Math.sin(i * 7923) + 1) * 80;
    ctx.fillStyle = i % 4 ? "#d7e7ff90" : "#fffbd1";
    ctx.fillRect(x, y, 1, 1);
    if (i % 9 === 0) {
      ctx.fillRect(x - 1, y, 3, 1);
      ctx.fillRect(x, y - 1, 1, 3);
    }
  }
  ctx.fillStyle = "#fff6bf";
  ctx.beginPath();
  ctx.arc(280, 32, 17, 0, Math.PI * 2);
  ctx.fill();
  for (let i = 0; i < 16; i++) {
    const x = Math.round(i * 35 - ((t * 12) % 560));
    const h = ((i * 19) % 26) + 15;
    ctx.fillStyle = "#263a7c";
    for (let j = 0; j < h; j++) {
      const dx = x < -50 ? x + 560 : x;
      ctx.fillRect(dx - j, 178 - h + j, j * 2, 3);
    }
  }
  for (let i = 0; i < 14; i++) {
    const x = Math.round((i * 32 + 448 - ((t * 42) % 448)) % 448) - 42;
    const y = 158 + ((i * 9) % 14);
    ctx.fillStyle = "#122356";
    ctx.fillRect(x, y, 24, 26);
    ctx.fillRect(x + 4, y - 10, 4, 11);
    ctx.fillStyle = "#a4ceff";
    ctx.fillRect(x + 3, y - 11, 6, 2);
    for (let j = 0; j < 8; j++) {
      ctx.fillStyle = "#101f49";
      ctx.fillRect(x + 12 - 2 * j, y - 7 + j, 4 * j, 3);
      ctx.fillStyle = "#bddbff";
      ctx.fillRect(x + 11 - 2 * j, y - 9 + j, 3, 2);
      ctx.fillRect(x + 11 + 2 * j, y - 9 + j, 3, 2);
    }
    ctx.fillStyle = "#ffc85d";
    for (let k = 3; k < 24; k += 7) ctx.fillRect(x + k, y + 5, 4, 5);
  }
  ctx.fillStyle = "#c3d9ff4d";
  for (const y of [63, 112])
    for (let x = 0; x < 360; x += 8) ctx.fillRect(x, y, 4, 1);
}

export function dash() {
  const { body, signal, dialog } = panel("Sleigh Dash", "dash");
  body.innerHTML = `<div class="score-strip"><span id="points"></span>
    <span id="gifts"></span><span id="time"></span></div>
    <div class="flight"><canvas id="run" width="360" height="180" tabindex="0" aria-label="Three flight lanes. Use the up and down arrows or tap a lane." role="application"></canvas><div id="banner"></div></div>
    <p class="tip" id="instructions">Tap a lane or use ↑ ↓ to catch 10 gifts. Dodge the coal. A gold star gives four seconds of shield and gift magnet!</p>
    <div class="row game-controls"><button class="action primary" id="start"></button><button class="round" id="restart" aria-label="Restart" title="Restart">${icon("RotateCcw")}</button>
    <button class="round" id="game-audio" aria-label="Sound"></button><span id="best"></span></div>`;
  const canvas = find<HTMLCanvasElement>("#run", body);
  const ctx = canvas.getContext("2d")!;
  ctx.imageSmoothingEnabled = false;
  const start = find("#start", body);
  const banner = find("#banner", body);
  const instructions = find("#instructions", body);
  const audioButton = find("#game-audio", body);
  const tip = instructions.textContent;
  let state: "ready" | "running" | "paused" | "done" = "ready";
  let game = new Dash();
  let frame = 0,
    last = 0;
  let best = Number(recall("dash.best")) || 0;
  let sparks: {
    x: number;
    y: number;
    dx: number;
    dy: number;
    start: number;
    color: string;
  }[] = [];
  const updateAudio = () => {
    audioButton.innerHTML = icon(soundOn() ? "Volume2" : "VolumeX");
    audioButton.setAttribute("aria-pressed", String(soundOn()));
  };
  updateAudio();
  audioButton.onclick = () => {
    toggleAudio();
    updateAudio();
  };
  const stats = () => {
    find("#points", body).textContent = game.score + " pts";
    find("#gifts", body).innerHTML =
      pixel("gift", 21) +
      " " +
      game.gifts +
      (game.gifts >= 10 ? " ✓" : " / 10");
    find("#time", body).textContent = Math.ceil(runSeconds - game.time) + "s";
    find("#best", body).textContent = "Best · " + best;
  };
  function steer(lane: number) {
    game.steer(lane);
    canvas.setAttribute(
      "aria-label",
      "Lane " +
        (game.lane + 1) +
        " of 3. Use the up and down arrows or tap a lane.",
    );
  }
  function hit(drop: Drop) {
    if (drop.kind === "star") chime([84, 88, 91]);
    else if (drop.kind === "coal") tone(game.power > 0 ? 88 : 41, 0.35);
    else tone(70 + Math.min(game.streak, 12));
    if (!animated()) return;
    for (let i = 0; i < 13; i++) {
      sparks.push({
        x: drop.x,
        y: drop.y,
        dx: Math.cos(i * 3.4) * 66,
        dy: Math.sin(i * 3.4) * 66,
        start: game.time,
        color: drop.kind === "coal" ? "#f4879f" : i % 2 ? "#fffaf0" : "#ffe26a",
      });
    }
  }
  function render() {
    const t = game.time;
    skyline(ctx, animated() ? t : 0);
    const y = Math.round(game.y);
    if (game.power > 0) {
      ctx.strokeStyle = "#ffdd5f";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(56, y, 35, 21, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.save();
    ctx.translate(29, y - 14);
    paintSleigh(ctx, animated() ? t * 1000 : 0);
    ctx.restore();
    for (const drop of game.drops) {
      const x = Math.round(drop.x),
        dy = Math.round(drop.y);
      ctx.fillStyle = drop.kind === "coal" ? "#e693b1" : "#fff5b3";
      ctx.beginPath();
      ctx.arc(x, dy, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.drawImage(sprite(drop.kind), x - 10, dy - 10, 20, 20);
    }
    sparks = sparks.filter((s) => t - s.start < 0.38);
    for (const s of sparks) {
      const elapsed = t - s.start;
      ctx.fillStyle = s.color;
      ctx.fillRect(
        s.x + s.dx * elapsed,
        s.y + s.dy * elapsed + 80 * elapsed ** 2,
        2,
        2,
      );
    }
  }
  function refresh() {
    const on = state === "running";
    start.innerHTML =
      icon(on ? "Pause" : "Play") +
      {
        ready: "Start flight",
        running: "Pause",
        paused: "Resume",
        done: "Fly again",
      }[state];
    banner.hidden = on;
    banner.textContent =
      state === "done"
        ? game.gifts >= 10
          ? "Special delivery!"
          : "Time’s up!"
        : state === "ready"
          ? "Ready to fly?"
          : "Paused";
    stats();
    render();
  }
  function tick(now: number) {
    if (state !== "running") return;
    const before = game.score,
      count = game.gifts,
      seconds = Math.floor(game.time);
    game.advance(Math.min(0.05, (now - last) / 1000), hit);
    last = now;
    if (
      before !== game.score ||
      count !== game.gifts ||
      seconds !== Math.floor(game.time)
    )
      stats();
    if (game.time >= runSeconds) {
      state = "done";
      const record = game.score > best;
      best = Math.max(best, game.score);
      remember("dash.best", String(best));
      if (game.gifts >= 10) award("dash");
      instructions.textContent = `${record ? "New record! " : ""}${game.gifts} gifts · Best streak of ${game.bestStreak} · ${game.score} points`;
      refresh();
      start.focus();
      return;
    }
    render();
    frame = requestAnimationFrame(tick);
  }
  function pause() {
    if (state !== "running") return;
    state = "paused";
    cancelAnimationFrame(frame);
    refresh();
  }
  function launch(restart = false) {
    if (state === "running" && !restart) return pause();
    if (restart || state === "done") {
      game = new Dash();
      steer(1);
      sparks = [];
    }
    instructions.textContent = tip;
    state = "running";
    refresh();
    canvas.focus({ preventScroll: true });
    cancelAnimationFrame(frame);
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }
  start.onclick = () => launch();
  find("#restart", body).onclick = () => launch(true);
  dialog.addEventListener("keydown", (e) => {
    if (e.code === "Space" && e.target === canvas) {
      e.preventDefault();
      if (!e.repeat) launch();
    }
    if (state !== "running") return;
    if (["ArrowUp", "ArrowDown", "1", "2", "3"].includes(e.key)) {
      e.preventDefault();
      if (!e.repeat)
        steer(
          e.key === "ArrowUp"
            ? game.lane - 1
            : e.key === "ArrowDown"
              ? game.lane + 1
              : Number(e.key) - 1,
        );
    }
  });
  function pointer(e: PointerEvent) {
    if (state !== "running") return;
    const rect = canvas.getBoundingClientRect();
    const y = ((e.clientY - rect.top) / rect.height) * 180;
    steer(Math.round((y - lanes[0]) / (lanes[1] - lanes[0])));
  }
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId);
    pointer(e);
  };
  canvas.onpointermove = (e) => {
    if (e.buttons) pointer(e);
  };
  window.addEventListener("blur", pause, { signal });
  document.addEventListener(
    "visibilitychange",
    () => {
      if (document.hidden) pause();
    },
    { signal },
  );
  signal.addEventListener("abort", () => cancelAnimationFrame(frame));
  steer(game.lane);
  refresh();
}
