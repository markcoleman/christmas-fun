import { paintSleigh } from "./sprites";
import { animated, find, toast } from "./ui";
import { tone } from "./sound";

const wishes = [
  "Pip caught your wish. He’s keeping it warm in his scarf.",
  "A tiny light just blinked back from the lighthouse.",
  "The keeper spotted your star through her telescope.",
];

export function snow() {
  const canvas = find<HTMLCanvasElement>("#weather");
  const ctx = canvas.getContext("2d")!;
  const sled = document
    .querySelector<HTMLCanvasElement>(".flyby canvas")
    ?.getContext("2d");
  let flakes: { x: number; y: number; s: number; speed: number }[] = [];
  let w = 0,
    h = 0,
    frame = 0,
    then = 0;
  let visible = true;
  let wishedAt = -10000,
    wish = 0;
  document.querySelectorAll<HTMLButtonElement>(".moon").forEach((moon) => {
    moon.onclick = () => {
      wishedAt = performance.now();
      toast(wishes[wish++ % wishes.length]);
      tone(87, 0.65);
    };
  });

  // Short, staggered trails leave the reading area clear again after a wish.
  function shootingStars(t: number) {
    const since = t - wishedAt;
    if (since < 0 || since > 3400) return;
    for (let i = 0; i < 12; i++) {
      const progress = (since - 170 * i) / (850 + 135 * (i % 4));
      if (progress < 0 || progress > 1) continue;
      const x = w * (0.24 + ((i * 3) % 11) / 12 - progress * 0.32);
      const y = h * (0.035 + ((i * 5) % 13) * 0.018 + 0.21 * progress);
      const dx = w * 0.055,
        dy = h * 0.036;
      const trail = ctx.createLinearGradient(x, y, x + dx, y - dy);
      trail.addColorStop(0, "#fff6ae");
      trail.addColorStop(1, "#ffcf6d00");
      ctx.globalAlpha = Math.sin(progress * Math.PI);
      ctx.strokeStyle = trail;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + dx, y - dy);
      ctx.stroke();
      ctx.fillStyle = "#fffcdf";
      ctx.fillRect(x - 4, y - 1, 9, 2);
      ctx.fillRect(x - 1, y - 4, 2, 9);
    }
    ctx.globalAlpha = 1;
  }
  function draw(t: number) {
    ctx.clearRect(0, 0, w, h);
    if (sled) {
      sled.clearRect(0, 0, 108, 38);
      sled.save();
      sled.translate(27, 8);
      paintSleigh(sled, t, 2);
      sled.restore();
      for (let i = 0; i < 16; i++) {
        const d = (i * 7 + t / 70) % 28;
        sled.fillStyle = i % 2 ? "#fff4bc" : "#ffb633";
        sled.globalAlpha = 1 - d / 28;
        sled.fillRect(
          31 - Math.floor(d),
          29 + Math.floor(Math.sin(i * 4312) * d * 0.33),
          i % 4 ? 1 : 2,
          1,
        );
      }
      sled.globalAlpha = 1;
    }
    if (!animated()) return;
    shootingStars(t);
    for (const f of flakes) {
      const x = (w + f.x + Math.sin(t * 0.00064 + f.y) * 16 + t * 0.006) % w;
      const y = (f.y + t * f.speed) % h;
      ctx.fillStyle = `rgba(240,250,255,${0.34 + f.s * 0.16})`;
      ctx.fillRect(x, y, f.s, f.s);
    }
    for (let i = 0; i < 13; i++) {
      const x = w * ((0.37 * i + 0.13) % 1),
        y = h * ((0.173 * i + 0.23) % 0.42);
      const alpha = (1 + Math.sin(t * 0.002 + i * 734)) * 0.4;
      ctx.fillStyle = `rgba(255,234,156,${alpha})`;
      ctx.fillRect(x - 4, y, 9, 1.5);
      ctx.fillRect(x, y - 4, 1.5, 9);
    }
  }
  function tick(t: number) {
    if (t - then > 40) {
      draw(t);
      then = t;
    }
    frame = requestAnimationFrame(tick);
  }
  function refresh() {
    cancelAnimationFrame(frame);
    draw(0);
    if (visible && animated() && !document.hidden)
      frame = requestAnimationFrame(tick);
  }
  new ResizeObserver(() => {
    w = canvas.width = canvas.clientWidth;
    h = canvas.height = canvas.clientHeight;
    flakes = Array.from({ length: Math.min(320, (w * h) / 5100) }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      s: Math.random() * 2.3 + 1,
      speed: Math.random() * 0.045 + 0.01,
    }));
    refresh();
  }).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    refresh();
  }).observe(canvas);
  document.addEventListener("snowchange", refresh);
  document.addEventListener("visibilitychange", refresh);
}
