// Projectile without air resistance, launched from the ground (y = 0).

export interface Projectile {
  v0: number; // m/s
  angleDeg: number;
  g: number; // m/s²
}

export function flightTime({ v0, angleDeg, g }: Projectile): number {
  return (2 * v0 * Math.sin(toRad(angleDeg))) / g;
}

export function range({ v0, angleDeg, g }: Projectile): number {
  return (v0 * v0 * Math.sin(2 * toRad(angleDeg))) / g;
}

export function maxHeight({ v0, angleDeg, g }: Projectile): number {
  const vy = v0 * Math.sin(toRad(angleDeg));
  return (vy * vy) / (2 * g);
}

/** Position at time t (clamped to the flight). */
export function positionAt(p: Projectile, t: number): { x: number; y: number } {
  const tt = Math.min(Math.max(t, 0), flightTime(p));
  const a = toRad(p.angleDeg);
  return { x: p.v0 * Math.cos(a) * tt, y: p.v0 * Math.sin(a) * tt - 0.5 * p.g * tt * tt };
}

/** n+1 points of the trajectory from launch to landing. */
export function trajectory(p: Projectile, n = 60): { x: number; y: number }[] {
  const T = flightTime(p);
  return Array.from({ length: n + 1 }, (_, i) => positionAt(p, (T * i) / n));
}

const toRad = (deg: number) => (deg * Math.PI) / 180;
