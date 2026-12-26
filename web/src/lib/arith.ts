// Whole-number arithmetic as taught at school, step by step.

export type Sign = "<" | "=" | ">";

export function compare(a: number, b: number): Sign {
  return a < b ? "<" : a > b ? ">" : "=";
}

/** Tens and units of a number below 100. */
export function placeValue(n: number): { tens: number; units: number } {
  if (!Number.isInteger(n) || n < 0 || n > 99) throw new Error(`placeValue: expected an integer in 0..99, got ${n}`);
  return { tens: Math.floor(n / 10), units: n % 10 };
}

/** Pairs and leftover: n = 2 × pairs + leftover. */
export function parity(n: number): { pairs: number; leftover: 0 | 1; even: boolean } {
  const leftover = (n % 2) as 0 | 1;
  return { pairs: (n - leftover) / 2, leftover, even: leftover === 0 };
}

/** Positions visited when moving one unit at a time from `start` by `step` (signed). */
export function hops(start: number, step: number): number[] {
  const dir = Math.sign(step);
  return Array.from({ length: Math.abs(step) }, (_, i) => start + dir * (i + 1));
}

export interface ColumnAddition {
  a: { tens: number; units: number };
  b: { tens: number; units: number };
  unitsSum: number;
  carry: 0 | 1;
  units: number;
  tens: number;
  result: number;
}

/** Column addition of two numbers whose sum is below 100. */
export function columnAddition(a: number, b: number): ColumnAddition {
  if (a + b > 99) throw new Error(`columnAddition: ${a} + ${b} is above 99`);
  const pa = placeValue(a);
  const pb = placeValue(b);
  const unitsSum = pa.units + pb.units;
  const carry = (unitsSum >= 10 ? 1 : 0) as 0 | 1;
  const units = unitsSum % 10;
  const tens = pa.tens + pb.tens + carry;
  return { a: pa, b: pb, unitsSum, carry, units, tens, result: tens * 10 + units };
}
