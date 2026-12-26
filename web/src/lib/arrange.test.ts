import { describe, expect, it } from "vitest";
import { bounds, grid, row, scatter, stack } from "./arrange";

describe("arrange", () => {
  it("grid is row-major", () => {
    expect(grid(7, 5)).toEqual([[0.5, 0.5], [1.5, 0.5], [2.5, 0.5], [3.5, 0.5], [4.5, 0.5], [0.5, 1.5], [1.5, 1.5]]);
  });
  it("row and stack", () => {
    expect(row(3, { y: 2 })).toEqual([[0.5, 2], [1.5, 2], [2.5, 2]]);
    expect(stack(3, { x: 1, bottom: 5 })).toEqual([[1, 5], [1, 4], [1, 3]]);
  });
  it("scatter is deterministic, in bounds and without overlap", () => {
    const pts = scatter(12, 8, 5, 42);

    expect(scatter(12, 8, 5, 42)).toEqual(pts);
    expect(scatter(12, 8, 5, 43)).not.toEqual(pts);
    for (const [x, y] of pts) {
      expect(x).toBeGreaterThanOrEqual(0.5);
      expect(x).toBeLessThanOrEqual(7.5);
      expect(y).toBeLessThanOrEqual(4.5);
    }
    for (let i = 0; i < pts.length; i++)
      for (let j = i + 1; j < pts.length; j++) expect(Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1])).toBeGreaterThanOrEqual(1.1);
  });
  it("scatter falls back to a grid when crowded", () => {
    expect(scatter(30, 3, 3, 1)).toHaveLength(30);
  });
  it("bounds", () => {
    expect(bounds([[0.5, 0.5], [3.5, 1.5]])).toEqual([4, 2]);
    expect(bounds([], [2, 2])).toEqual([2, 2]);
  });
});
