// Fourier analysis for the widgets: sums of waves, the "winding" picture of the transform,
// the discrete transform (exact DFT and radix-2 FFT) and epicycles. Complex numbers are [re, im].

export type Complex = [number, number];
export type RealFn = (t: number) => number;

export interface Wave {
  /** Frequency in cycles per unit of time. */
  freq: number;
  amp: number;
  /** Phase in turns (0..1). */
  phase?: number;
}

const TAU = 2 * Math.PI;

export const add = (a: Complex, b: Complex): Complex => [a[0] + b[0], a[1] + b[1]];
export const mul = (a: Complex, b: Complex): Complex => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
export const abs = (a: Complex): number => Math.hypot(a[0], a[1]);
/** e^{iθ}: the point at angle θ on the unit circle. */
export const cis = (theta: number): Complex => [Math.cos(theta), Math.sin(theta)];

/** t -> Σ amp · cos(2π (freq · t + phase)). */
export function sumOfWaves(waves: Wave[]): RealFn {
  return (t) => waves.reduce((s, w) => s + w.amp * Math.cos(TAU * (w.freq * t + (w.phase ?? 0))), 0);
}

/** n samples of f on [0, duration) (no endpoint, so a whole number of periods tiles exactly). */
export function sample(f: RealFn, n: number, duration: number): { t: number[]; y: number[] } {
  const t = Array.from({ length: n }, (_, i) => (i * duration) / n);
  return { t, y: t.map(f) };
}

/**
 * The signal wound around the origin at `freq` turns per unit of time: each value y(t) becomes
 * the point y(t) · e^{-2πi·freq·t}.
 */
export function wind(t: number[], y: number[], freq: number): Complex[] {
  return t.map((ti, i) => {
    const [c, s] = cis(-TAU * freq * ti);
    return [y[i] * c, y[i] * s];
  });
}

/** Centre of mass of the wound signal: the (normalised) Fourier transform at `freq`. */
export function windingCentre(t: number[], y: number[], freq: number): Complex {
  const pts = wind(t, y, freq);
  const sum = pts.reduce(add, [0, 0]);
  return [sum[0] / pts.length, sum[1] / pts.length];
}

/** |centre| for each frequency: peaks where the signal contains that frequency. */
export function windingSpectrum(t: number[], y: number[], freqs: number[]): number[] {
  return freqs.map((f) => abs(windingCentre(t, y, f)));
}

/**
 * Leakage: a wave of amplitude `amp` and frequency ν, watched for `duration` seconds and wound at
 * ξ = ν + delta. The drawing slips `delta · duration` turns behind; its centre is at distance
 * (amp/2) · |sin(π·delta·T) / (π·delta·T)| (ignoring the small mirror term at −ν). Zero exactly when
 * the slip is a whole number of turns; the peak's width (zero to zero) is 2 / duration.
 */
export function windowedPeak(amp: number, delta: number, duration: number): number {
  const x = Math.PI * delta * duration;
  return (amp / 2) * (Math.abs(x) < 1e-12 ? 1 : Math.abs(Math.sin(x) / x));
}

/** Discrete Fourier transform, exact O(n²): X[k] = Σ x[n] e^{-2πi kn/N}. */
export function dft(x: (number | Complex)[]): Complex[] {
  const n = x.length;
  const xs = x.map((v): Complex => (typeof v === "number" ? [v, 0] : v));
  return Array.from({ length: n }, (_, k) => {
    let re = 0;
    let im = 0;
    for (let j = 0; j < n; j++) {
      const [c, s] = cis((-TAU * k * j) / n);
      re += xs[j][0] * c - xs[j][1] * s;
      im += xs[j][0] * s + xs[j][1] * c;
    }
    return [re, im];
  });
}

/** Fast Fourier transform (radix-2, recursive). Length must be a power of two. Same result as dft. */
export function fft(x: (number | Complex)[]): Complex[] {
  const n = x.length;
  if (n === 0 || (n & (n - 1)) !== 0) throw new Error(`fft: length must be a power of two, got ${n}`);
  const xs = x.map((v): Complex => (typeof v === "number" ? [v, 0] : v));
  const rec = (a: Complex[]): Complex[] => {
    const m = a.length;
    if (m === 1) return [a[0]];
    const even = rec(a.filter((_, i) => i % 2 === 0));
    const odd = rec(a.filter((_, i) => i % 2 === 1));
    const out: Complex[] = new Array(m);
    for (let k = 0; k < m / 2; k++) {
      const tw = mul(cis((-TAU * k) / m), odd[k]);
      out[k] = add(even[k], tw);
      out[k + m / 2] = [even[k][0] - tw[0], even[k][1] - tw[1]];
    }
    return out;
  };
  return rec(xs);
}

/** Amplitude of each frequency 0..N/2 for a real signal sampled over one unit of time. */
export function amplitudeSpectrum(y: number[]): number[] {
  const n = y.length;
  const X = dft(y);
  return X.slice(0, Math.floor(n / 2) + 1).map((c, k) => (abs(c) / n) * (k === 0 || 2 * k === n ? 1 : 2));
}

export interface Epicycle {
  freq: number;
  radius: number;
  /** Starting angle in radians. */
  phase: number;
}

/** Circles (one per frequency) whose chain traces the closed curve `points`, largest first. */
export function epicycles(points: Complex[]): Epicycle[] {
  const n = points.length;
  return dft(points)
    .map((c, k) => ({ freq: k <= n / 2 ? k : k - n, radius: abs(c) / n, phase: Math.atan2(c[1], c[0]) }))
    .sort((a, b) => b.radius - a.radius);
}

/** Centres of the chain at time t ∈ [0, 1) with the first `count` circles; the last point draws. */
export function epicycleChain(circles: Epicycle[], t: number, count = circles.length): Complex[] {
  const chain: Complex[] = [[0, 0]];
  for (const c of circles.slice(0, count)) {
    chain.push(add(chain[chain.length - 1], mul([c.radius, 0], cis(TAU * c.freq * t + c.phase))));
  }
  return chain;
}

/** Closed shapes for the epicycles widget, sampled with n points, roughly within [-1, 1]². */
export const shapes = {
  heart: (n: number): Complex[] =>
    Array.from({ length: n }, (_, i) => {
      const s = (TAU * i) / n;
      return [(16 * Math.sin(s) ** 3) / 17, (13 * Math.cos(s) - 5 * Math.cos(2 * s) - 2 * Math.cos(3 * s) - Math.cos(4 * s)) / 17];
    }),
  square: (n: number): Complex[] =>
    Array.from({ length: n }, (_, i) => {
      const u = (4 * i) / n;
      const side = Math.floor(u);
      const f = u - side;
      const corners: Complex[] = [[-0.8, -0.8], [0.8, -0.8], [0.8, 0.8], [-0.8, 0.8], [-0.8, -0.8]];
      const [a, b] = [corners[side], corners[side + 1]];
      return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
    }),
  star: (n: number): Complex[] =>
    Array.from({ length: n }, (_, i) => {
      // Five points: straight segments between 10 vertices alternating between two radii.
      const u = (10 * i) / n;
      const v = Math.floor(u);
      const f = u - v;
      const vertex = (j: number): Complex => {
        const r = j % 2 === 0 ? 0.95 : 0.4;
        const a = Math.PI / 2 + (TAU * j) / 10;
        return [r * Math.cos(a), r * Math.sin(a)];
      };
      const [a, b] = [vertex(v), vertex(v + 1)];
      return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
    }),
} as const;

export type ShapeName = keyof typeof shapes;
