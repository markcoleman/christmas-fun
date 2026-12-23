// The canvas has a fixed logical size. Physics and scoring use elapsed game
// time, never frame counts, so a 60 Hz phone and a 120 Hz laptop play alike.
export const lanes = [39, 88, 137];
export const runSeconds = 30;
const playerX = 66;
export type Drop = { x: number; y: number; kind: "star" | "gift" | "coal" };

export class Dash {
  lane = 1;
  y = lanes[1];
  time = 0;
  gifts = 0;
  score = 0;
  streak = 0;
  bestStreak = 0;
  power = 0;
  drops: Drop[] = [];
  private nextDrop = 0;
  private waves = 0;
  private nextLane = 1;
  constructor(private random = Math.random) {}

  steer(lane: number) {
    this.lane = Math.min(2, Math.max(0, lane));
  }

  private spawn() {
    if (this.waves) this.nextLane = Math.floor(this.random() * lanes.length);
    const bonus = this.waves % 11 === 7;
    this.drops.push({
      x: 380,
      y: lanes[this.nextLane],
      kind: bonus ? "star" : "gift",
    });
    if (this.waves >= 3 && !bonus) {
      const other = (this.nextLane + 1 + Math.floor(this.random() * 2)) % 3;
      this.drops.push({ x: 380, y: lanes[other], kind: "coal" });
    }
    this.nextDrop += 1.16 - this.time / 90;
    this.waves++;
  }

  advance(dt: number, onHit: (drop: Drop) => void) {
    if (this.time >= runSeconds) return;
    this.time = Math.min(runSeconds, this.time + dt);
    this.power = Math.max(0, this.power - dt);
    this.y += (lanes[this.lane] - this.y) * (1 - Math.exp(-dt * 16));
    if (this.time >= this.nextDrop && this.time < runSeconds - 1.5)
      this.spawn();
    const speed = 126 + this.time * 3;
    this.drops = this.drops.filter((drop) => {
      drop.x -= speed * dt;
      const magnetic = this.power > 0 && drop.kind === "gift";
      if (magnetic && drop.x < 180)
        drop.y += (this.y - drop.y) * (1 - Math.exp(-dt * 12));
      if (Math.abs(drop.x - playerX) < 21 && Math.abs(drop.y - this.y) < 20) {
        switch (drop.kind) {
          case "gift":
            this.gifts++;
            this.streak++;
            this.bestStreak = Math.max(this.bestStreak, this.streak);
            this.score += 10 + Math.min(5, this.streak - 1) * 2;
            break;
          case "star":
            this.power = 4;
            break;
          case "coal":
            if (this.power <= 0) {
              this.score = Math.max(0, this.score - 10);
              this.streak = 0;
            }
            break;
        }
        onHit(drop);
        return false;
      }
      if (drop.x < playerX - 22 && drop.kind === "gift") this.streak = 0;
      return drop.x > -16;
    });
  }
}
