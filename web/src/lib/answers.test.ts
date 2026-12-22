import { describe, expect, it } from "vitest";
import { isCorrect, parseNumber } from "./answers";

describe("parseNumber", () => {
  it.each([
    ["6", 6], ["2,5", 2.5], ["2.5", 2.5], ["-3", -3], [" 1 000 ", 1000], ["1/4", 0.25], ["1e3", 1000], ["−2", -2], [".5", 0.5],
  ])("parses %j", (input, expected) => {
    expect(parseNumber(input)).toBeCloseTo(expected as number);
  });
  it.each(["", "abc", "1/0", "2,5,1", "--1"])("rejects %j", (input) => {
    expect(parseNumber(input)).toBeNull();
  });
});

describe("isCorrect", () => {
  it("uses the absolute tolerance", () => {
    expect(isCorrect(9.8, 9.81, 0.05)).toBe(true);
    expect(isCorrect(9.7, 9.81, 0.05)).toBe(false);
  });
  it("without tolerance only accepts (almost) exact values", () => {
    expect(isCorrect(1 / 3, 0.333333333333, 0)).toBe(true);
    expect(isCorrect(0.33, 1 / 3)).toBe(false);
  });
});
