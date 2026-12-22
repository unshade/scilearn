import { describe, expect, it } from "vitest";
import { flightTime, maxHeight, positionAt, range, trajectory } from "./projectile";

const p = { v0: 20, angleDeg: 45, g: 9.81 };

describe("projectile", () => {
  it("range is v0² sin(2θ) / g and is maximal at 45°", () => {
    expect(range(p)).toBeCloseTo(400 / 9.81);
    expect(range({ ...p, angleDeg: 30 })).toBeLessThan(range(p));
    expect(range({ ...p, angleDeg: 30 })).toBeCloseTo(range({ ...p, angleDeg: 60 }));
  });
  it("max height and flight time", () => {
    expect(maxHeight({ ...p, angleDeg: 90 })).toBeCloseTo(400 / (2 * 9.81));
    expect(flightTime({ ...p, angleDeg: 90 })).toBeCloseTo(40 / 9.81);
  });
  it("lands at the range, at ground level", () => {
    const end = positionAt(p, flightTime(p));

    expect(end.x).toBeCloseTo(range(p));
    expect(end.y).toBeCloseTo(0);
  });
  it("trajectory goes from origin to landing point", () => {
    const pts = trajectory(p, 10);

    expect(pts).toHaveLength(11);
    expect(pts[0]).toEqual({ x: 0, y: 0 });
    expect(pts[10].x).toBeCloseTo(range(p));
  });
});
