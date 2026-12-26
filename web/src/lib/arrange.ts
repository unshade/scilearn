// Positions for groups of objects (centres, in "object units": one object ≈ 1 unit wide).

export type Pt = [number, number];

/** Row-major grid starting at (x, y). */
export function grid(n: number, cols: number, { x = 0.5, y = 0.5, gap = 1 }: { x?: number; y?: number; gap?: number } = {}): Pt[] {
  return Array.from({ length: n }, (_, i) => [x + (i % cols) * gap, y + Math.floor(i / cols) * gap]);
}

/** A single row. */
export const row = (n: number, opts: { x?: number; y?: number; gap?: number } = {}) => grid(n, Math.max(1, n), opts);

/** A vertical stack growing upwards from (x, bottom). */
export function stack(n: number, { x = 0.5, bottom = 9.5, gap = 1 }: { x?: number; bottom?: number; gap?: number } = {}): Pt[] {
  return Array.from({ length: n }, (_, i) => [x, bottom - i * gap]);
}

/** Seeded pseudo-random numbers (mulberry32): same seed, same picture. */
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** n points scattered in a w × h box, at least `minDist` apart (deterministic for a seed).
 *  Falls back to a grid if the box is too crowded. */
export function scatter(n: number, w: number, h: number, seed = 1, minDist = 1.1): Pt[] {
  const rand = rng(seed);
  const pts: Pt[] = [];
  for (let tries = 0; pts.length < n && tries < n * 400; tries++) {
    const p: Pt = [0.5 + rand() * (w - 1), 0.5 + rand() * (h - 1)];
    if (pts.every((q) => Math.hypot(p[0] - q[0], p[1] - q[1]) >= minDist)) pts.push(p);
  }
  return pts.length === n ? pts : grid(n, Math.max(1, Math.floor(w)));
}

/** Size of the box containing all points (with half a unit of margin). */
export function bounds(points: Pt[], min: Pt = [1, 1]): Pt {
  return [
    Math.max(min[0], ...points.map((p) => p[0] + 0.5)),
    Math.max(min[1], ...points.map((p) => p[1] + 0.5)),
  ];
}
