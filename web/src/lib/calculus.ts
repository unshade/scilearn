// Numeric calculus for the widgets. Functions come from lib/expr (`compile(parse("x^2"))`).

export type RealFn = (x: number) => number;

/** Slope of the secant through (a, f(a)) and (a + h, f(a + h)). */
export function secantSlope(f: RealFn, a: number, h: number): number {
  return (f(a + h) - f(a)) / h;
}

/** f'(a) by a central difference (exact to ~1e-8 for smooth functions). */
export function derivativeAt(f: RealFn, a: number, h = 1e-5): number {
  return (f(a + h) - f(a - h)) / (2 * h);
}

/** Tangent line at a: x -> f(a) + f'(a)(x - a). */
export function tangentLine(f: RealFn, a: number): RealFn {
  const y0 = f(a);
  const m = derivativeAt(f, a);
  return (x) => y0 + m * (x - a);
}
