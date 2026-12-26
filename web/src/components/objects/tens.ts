import type { Pt } from "@/lib/arrange";
import type { Outline } from "./TokenField";

// Shared geometry for "tens and units" scenes: a ten is a column of 10 cubes with an outline.
export const BOTTOM = 9.5;
export const GAP = 0.9;
export const COL = 1.3;
export const HEIGHT = 10.2;

/** Centre of cube `j` (0 = bottom) in the column at x. */
export const inColumn = (x: number, j: number): Pt => [x, BOTTOM - j * GAP];
/** x of the i-th tens column. */
export const tensX = (i: number) => 0.7 + i * COL;
/** Outline around a full column of ten at x. */
export const tenOutline = (id: string, x: number, label = "10"): Outline => ({
  id,
  x: x - 0.55,
  y: BOTTOM - 9 * GAP - 0.55,
  w: 1.1,
  h: 9 * GAP + 1.1,
  label,
});
