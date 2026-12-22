import { describe, expect, it } from "vitest";
import { fmt, functions, secantSlope, tangentAt } from "./calculus";

describe("calculus helpers", () => {
  it("secant slope tends to the derivative as h -> 0", () => {
    for (const fn of functions) {
      expect(secantSlope(fn.f, 1, 1e-6)).toBeCloseTo(fn.df(1), 4);
    }
  });
  it("tangent goes through (a, f(a)) with slope f'(a)", () => {
    const square = functions[0];
    const t = tangentAt(square, 3);

    expect(t(3)).toBe(9);
    expect(t(4) - t(3)).toBe(6);
  });
  it("formats with a French decimal comma", () => {
    expect(fmt(2.5, "fr")).toBe("2,5");
    expect(fmt(-0.001, "fr")).toBe("0");
  });
});
