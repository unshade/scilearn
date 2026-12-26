// Number formatting for UI text (not formulas: see expr.formatNumber).

export function round(x: number, digits = 2): number {
  const p = 10 ** digits;
  return Math.round(x * p) / p;
}

/** Formats with the locale's decimal separator, at most `digits` decimals; -0 shows as 0. */
export function fmt(x: number, lang = "fr", digits = 2): string {
  return new Intl.NumberFormat(lang, { maximumFractionDigits: digits, minimumFractionDigits: 0 }).format(round(x, digits) + 0);
}

/** Always exactly `digits` decimals ("0,50", "2,00"): live values keep the same width. */
export function fixed(x: number, lang = "fr", digits = 2): string {
  return new Intl.NumberFormat(lang, { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(round(x, digits) + 0);
}
