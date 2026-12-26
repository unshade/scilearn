import { describe, expect, it } from "vitest";
import { fixed, fmt, round } from "./format";

describe("format", () => {
  it("fmt drops useless decimals", () => {
    expect(fmt(2.5)).toBe("2,5");
    expect(fmt(2)).toBe("2");
    expect(fmt(-0.001)).toBe("0");
  });
  it("fixed always shows the same number of decimals", () => {
    expect(fixed(0.5)).toBe("0,50");
    expect(fixed(2)).toBe("2,00");
    expect(fixed(-0.004)).toBe("0,00");
    expect(fixed(1.23456, "en", 3)).toBe("1.235");
  });
  it("round", () => {
    expect(round(1.005 * 100) / 100).toBeCloseTo(1.01, 1);
  });
});
