// Small numeric helpers for the calculus widgets.

export interface RealFunction {
  id: string;
  tex: string; // f(x) in LaTeX
  derivativeTex: string;
  f: (x: number) => number;
  df: (x: number) => number;
}

export const functions: RealFunction[] = [
  { id: "square", tex: "x^2", derivativeTex: "2x", f: (x) => x * x, df: (x) => 2 * x },
  { id: "cubic", tex: "x^3 - 3x", derivativeTex: "3x^2 - 3", f: (x) => x ** 3 - 3 * x, df: (x) => 3 * x * x - 3 },
  { id: "sin", tex: "\\sin x", derivativeTex: "\\cos x", f: Math.sin, df: Math.cos },
];

/** Slope of the secant through (a, f(a)) and (a + h, f(a + h)). */
export function secantSlope(f: (x: number) => number, a: number, h: number): number {
  return (f(a + h) - f(a)) / h;
}

/** Tangent line at a: x -> f(a) + f'(a)(x - a). */
export function tangentAt(fn: RealFunction, a: number): (x: number) => number {
  const y0 = fn.f(a);
  const m = fn.df(a);
  return (x) => y0 + m * (x - a);
}

export function round(x: number, digits = 2): number {
  const p = 10 ** digits;
  return Math.round(x * p) / p;
}

/** Formats a number for display with the locale's decimal separator. */
export function fmt(x: number, lang = "fr", digits = 2): string {
  return new Intl.NumberFormat(lang, { maximumFractionDigits: digits, minimumFractionDigits: 0 }).format(round(x, digits) + 0);
}
