import { describe, expect, it } from "vitest";
import { isLevel, levels, maxLevel } from "./levels";

describe("levels", () => {
  it("are consecutive from 0 to maxLevel", () => {
    levels.forEach((l, i) => expect(l).toBe(i));
    expect(maxLevel).toBe(levels.length - 1);
  });
  it("isLevel", () => {
    expect(isLevel(0)).toBe(true);
    expect(isLevel(5)).toBe(true);
    expect(isLevel(6)).toBe(false);
    expect(isLevel(1.5)).toBe(false);
  });
});
