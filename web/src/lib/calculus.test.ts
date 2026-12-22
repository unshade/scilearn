import { describe, expect, it } from "vitest";
import { derivativeAt, secantSlope, tangentLine } from "./calculus";
import { compile, parseOrThrow } from "./expr";
import { fmt } from "./format";

const f = (src: string) => compile(parseOrThrow(src));

describe("calculus helpers", () => {
  it.each([
    ["x^2", 3, 6],
    ["x^3 - 3x", 0, -3],
    ["sin(x)", 0, 1],
    ["exp(x)", 1, Math.E],
  ])("derivative of %s at %d", (src, a, expected) => {
    expect(derivativeAt(f(src), a)).toBeCloseTo(expected, 6);
  });
  it("secant slope tends to the derivative as h -> 0", () => {
    expect(secantSlope(f("x^2"), 1, 1.5)).toBeCloseTo(3.5);
    expect(secantSlope(f("x^2"), 1, 1e-6)).toBeCloseTo(2, 4);
  });
  it("tangent goes through (a, f(a)) with slope f'(a)", () => {
    const t = tangentLine(f("x^2"), 3);

    expect(t(3)).toBeCloseTo(9);
    expect(t(4) - t(3)).toBeCloseTo(6);
  });
  it("formats with a French decimal comma", () => {
    expect(fmt(2.5, "fr")).toBe("2,5");
    expect(fmt(-0.001, "fr")).toBe("0");
  });
});
