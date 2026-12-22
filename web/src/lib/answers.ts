// Answer checking for exercises (runs in the browser; nothing is stored).

/** Parses "2,5", "2.5", "-3", "1e3", "1/3" (French or English decimals). null if invalid. */
export function parseNumber(input: string): number | null {
  const s = input.trim().replace(/\s+/g, "").replace(",", ".").replace("−", "-");
  if (s === "") return null;
  const frac = /^(-?\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)$/.exec(s);
  if (frac) {
    const d = Number(frac[2]);
    return d === 0 ? null : Number(frac[1]) / d;
  }
  if (!/^-?(\d+\.?\d*|\.\d+)(e-?\d+)?$/i.test(s)) return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

/** True when value is within tolerance of answer (absolute; 0 means a tiny relative margin). */
export function isCorrect(value: number, answer: number, tolerance = 0): boolean {
  const margin = tolerance > 0 ? tolerance : Math.max(1e-9, Math.abs(answer) * 1e-9);
  return Math.abs(value - answer) <= margin;
}
