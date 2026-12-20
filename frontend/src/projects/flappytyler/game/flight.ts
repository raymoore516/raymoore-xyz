import type { Rack } from '../types';

// Distances in pixels, velocities per 60 Hz tick.
export class Flight {
  readonly x: number;
  y = 145;
  v = -4.55;
  score = 0;
  beers = 0;
  distance = 0;
  readonly racks: Rack[];
  private readonly random: () => number;
  private transitions = 0;
  private smallMoves = 0;

  constructor(width: number, random = Math.random) {
    this.x = Math.round(width * 0.26);
    this.random = random;
    this.racks = [{ x: this.x + 163, y: 139 }];
  }
  flap() {
    this.v = -4.55;
  }
  nextHeight(previous: number) {
    // Use course position so collecting beer and rendering more racks on a
    // wide screen don't change the difficulty of a given rack.
    const progress = Math.min(1, this.transitions / 30);
    const reach = Math.round(60 + 48 * progress);
    const bigMove = this.random() < 0.1 + 0.4 * progress;
    const minimum = bigMove ? 48 : this.smallMoves >= 2 ? 24 : 0;

    // Draw uniformly from the allowed heights, skipping the excluded middle.
    // Clamping a random offset would pile up openings at the top and bottom.
    const low = Math.max(75, previous - reach);
    const high = Math.min(207, previous + reach);
    const choices = [];
    for (let y = low; y <= high; y++) {
      if (Math.abs(y - previous) >= minimum) choices.push(y);
    }
    const y = choices[Math.floor(this.random() * choices.length)];
    this.smallMoves = Math.abs(y - previous) < 24 ? this.smallMoves + 1 : 0;
    this.transitions++;
    return y;
  }
  tick(width: number, reward?: (points: number) => void) {
    this.v = Math.min(7, this.v + 0.29);
    this.y += this.v;
    this.distance += 1.65;
    if (this.y < 10 || this.y > 272) return false;
    const last = this.racks.at(-1)!;
    if (last.x < width) {
      const y = this.nextHeight(last.y);
      this.racks.push({ x: last.x + 148, y });
    }
    for (const r of this.racks) {
      r.x -= 1.65;
      const dx = Math.abs(this.x - r.x);
      const dy = Math.abs(this.y - r.y);
      // Circle against the nearest corner of the rack.
      if (Math.max(0, dx - 21) ** 2 + Math.max(0, 42 - dy) ** 2 < 100) return false;
      if (!r.drunk && dx * dx + dy * dy < 19 ** 2) {
        r.drunk = true;
        this.beers++;
        this.score += 2;
        reward?.(2);
      }
      if (!r.passed && r.x + 31 < this.x) {
        r.passed = true;
        this.score++;
        reward?.(1);
      }
    }
    if (this.racks[0].x < -25) this.racks.shift();
    return true;
  }
}
