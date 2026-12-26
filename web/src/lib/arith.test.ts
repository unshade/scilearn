import { describe, expect, it } from "vitest";
import { columnAddition, compare, hops, parity, placeValue } from "./arith";

describe("arith", () => {
  it("compare", () => {
    expect([compare(2, 5), compare(5, 5), compare(7, 3)]).toEqual(["<", "=", ">"]);
  });
  it("placeValue", () => {
    expect(placeValue(23)).toEqual({ tens: 2, units: 3 });
    expect(placeValue(7)).toEqual({ tens: 0, units: 7 });
    expect(() => placeValue(100)).toThrow();
    expect(() => placeValue(2.5)).toThrow();
  });
  it("parity", () => {
    expect(parity(7)).toEqual({ pairs: 3, leftover: 1, even: false });
    expect(parity(8)).toEqual({ pairs: 4, leftover: 0, even: true });
    expect(parity(0).even).toBe(true);
  });
  it("hops count one by one, in both directions", () => {
    expect(hops(3, 4)).toEqual([4, 5, 6, 7]);
    expect(hops(7, -3)).toEqual([6, 5, 4]);
    expect(hops(2, 0)).toEqual([]);
  });
  it("column addition with and without carry", () => {
    expect(columnAddition(27, 15)).toMatchObject({ unitsSum: 12, carry: 1, units: 2, tens: 4, result: 42 });
    expect(columnAddition(23, 14)).toMatchObject({ unitsSum: 7, carry: 0, units: 7, tens: 3, result: 37 });
    expect(columnAddition(5, 5)).toMatchObject({ carry: 1, units: 0, tens: 1, result: 10 });
    expect(() => columnAddition(60, 50)).toThrow(/above 99/);
  });
});
