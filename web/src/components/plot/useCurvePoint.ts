import { useMovablePoint } from "mafs";
import type { RealFn } from "../../lib/calculus";
import { palette } from "./palette";

/** A draggable point that stays on the curve y = f(x), with x clamped to [min, max]. */
export function useCurvePoint(f: RealFn, { x0, min, max, color = palette.handle }: { x0: number; min: number; max: number; color?: string }) {
  return useMovablePoint([x0, f(x0)], {
    constrain: ([x]) => {
      const cx = Math.min(max, Math.max(min, x));
      return [cx, f(cx)];
    },
    color,
  });
}
