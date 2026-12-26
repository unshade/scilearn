import { describe, expect, it } from "vitest";
import { compile, evaluate, machineStages, parse, parseOrThrow, substitute, toTex, type Expr } from "./expr";

const p = (s: string): Expr => {
  const r = parse(s);
  if (!r.ok) throw new Error(r.error);
  return r.expr;
};
const tex = (e: Expr, decimal: "," | "." = ".") => toTex(e, { decimal }).replace(/\s+/g, " ").trim();

describe("parse + toTex", () => {
  it.each([
    ["x^2 + 2*x", "{x}^{2} + 2x"],
    ["2x^2 - 5", "2{x}^{2} - 5"],
    ["3(x+1)", "3\\left(x + 1\\right)"],
    ["(x+1)*2", "\\left(x + 1\\right) \\times 2"],
    ["-x^2", "-{x}^{2}"],
    ["(-x)^2", "{\\left(-x\\right)}^{2}"],
    ["1/(x+1)", "\\frac{1}{x + 1}"],
    ["x - (x - 1)", "x - \\left(x - 1\\right)"],
    ["0,5x", "0.5x"],
    ["sin(x)", "\\sin\\left(x\\right)"],
    ["2sin(x)", "2\\sin\\left(x\\right)"],
    ["sqrt(x+1)", "\\sqrt{x + 1}"],
    ["exp(-x)", "e^{-x}"],
    ["2pi x", "2\\pi x"],
    ["abs(x)^2", "{\\left|x\\right|}^{2}"],
  ])("%s -> %s", (src, expected) => {
    expect(tex(p(src))).toBe(expected);
  });
  it.each(["2*", "y + 1", "(x + 1", "x )", "2 $ 3", "sin x"])("rejects %j", (src) => {
    expect(parse(src).ok).toBe(false);
  });
  it("parseOrThrow names the bad expression", () => {
    expect(() => parseOrThrow("2*")).toThrow(/invalid expression "2\*"/);
  });
});

describe("substitute", () => {
  it("uses an explicit × between numbers", () => {
    expect(tex(substitute(p("x^2 + 2x"), 3))).toBe("{3}^{2} + 2 \\times 3");
  });
  it("parenthesizes negative values", () => {
    expect(tex(substitute(p("x^2 - 3x"), -2))).toBe("{\\left(-2\\right)}^{2} - 3 \\times \\left(-2\\right)");
  });
  it("keeps the id of x on the value so it can morph", () => {
    const e = p("2x");
    const s = substitute(e, 3);
    expect(e.kind === "bin" && s.kind === "bin" && e.right.id === s.right.id).toBe(true);
  });
  it("French decimal comma", () => {
    expect(tex(substitute(p("x"), 2.5), ",")).toBe("2{,}5");
  });
});

describe("evaluate", () => {
  const steps = (src: string, x: number) => {
    const ev = evaluate(substitute(p(src), x));
    return { ...ev, shown: ev.steps.map((s) => [s.kind, tex(s.expr)]) };
  };

  it("powers, then products, then sums", () => {
    const ev = steps("x^2 + 2x", 3);

    expect(ev.shown).toEqual([
      ["pow", "9 + 2 \\times 3"],
      ["mul", "9 + 6"],
      ["add", "15"],
    ]);
    expect(ev.ok && ev.value).toBe(15);
  });
  it("parentheses first", () => {
    expect(steps("(x + 1) * 2", 1).shown).toEqual([
      ["paren", "2 \\times 2"],
      ["mul", "4"],
    ]);
  });
  it("-x² is the opposite of the square", () => {
    const ev = steps("-x^2", 3);

    expect(ev.shown.map((s) => s[0])).toEqual(["pow", "neg"]);
    expect(ev.ok && ev.value).toBe(-9);
  });
  it("same-precedence operations reduce together, left to right is preserved by the tree", () => {
    expect(steps("2x + 3x", 1).shown).toEqual([
      ["mul", "2 + 3"],
      ["add", "5"],
    ]);
    expect(steps("x - 1 - 1", 5).shown).toEqual([
      ["add", "4 - 1"],
      ["add", "3"],
    ]);
  });
  it("marks only the values computed in this step as fresh", () => {
    const ev = evaluate(substitute(p("x^2 + 2x"), 3));
    const fresh = (e: Expr): number[] =>
      e.kind === "num" ? (e.fresh ? [e.value] : []) : e.kind === "neg" ? fresh(e.arg) : e.kind === "bin" ? [...fresh(e.left), ...fresh(e.right)] : [];

    expect(ev.steps.map((s) => fresh(s.expr))).toEqual([[9], [6], [15]]);
  });
  it("no floating point noise", () => {
    const ev = steps("0.1x + 0.2", 1);
    expect(ev.ok && ev.value).toBe(0.3);
  });
  it("division by zero is undefined", () => {
    expect(steps("1/x", 0).ok).toBe(false);
  });
});

describe("compile", () => {
  it.each([
    ["x^3 - 3x", 2, 2],
    ["sin(x)", Math.PI / 2, 1],
    ["2pi x", 1, 2 * Math.PI],
    ["sqrt(x) + ln(x)", 1, 1],
    ["-x^2", 3, -9],
  ])("%s at %d", (src, x, expected) => {
    expect(compile(p(src))(x)).toBeCloseTo(expected);
  });
  it("NaN outside the domain", () => {
    expect(compile(p("sqrt(x)"))(-1)).toBeNaN();
    expect(compile(p("ln(x)"))(0)).toBeNaN();
  });
});

describe("evaluate with functions", () => {
  it("applies functions before powers and products", () => {
    const ev = evaluate(substitute(p("2sqrt(x)"), 9));

    expect(ev.steps.map((s) => [s.kind, tex(s.expr)])).toEqual([
      ["fn", "2 \\times 3"],
      ["mul", "6"],
    ]);
  });
  it("rounds long decimals to 4 places for display", () => {
    expect(tex(evaluate(substitute(p("sin(x)"), 1)).steps[0].expr)).toBe("0.8415");
  });
  it("ln of a negative number is undefined", () => {
    expect(evaluate(substitute(p("ln(x)"), -1)).ok).toBe(false);
  });
});

describe("machineStages", () => {
  it("tells the whole story: intro, x enters, x := 3, evaluation, result", () => {
    const stages = machineStages(p("x^2 + 2x"), 3);

    expect(stages.map((s) => s.kind)).toEqual(["intro", "enter", "substitute", "pow", "mul", "add", "result"]);
    expect(stages.map((s) => s.chip)).toEqual(["left", "inside", "inside", "inside", "inside", "inside", "gone"]);
    expect(stages.at(-1)?.output).toBe(15);
    expect(stages[1].tex).toContain("k-arg hl");
    expect(stages[2].tex).toContain("k-arg sub");
  });
  it("ends on 'undefined' when the value is outside the domain", () => {
    expect(machineStages(p("1/x"), 0).at(-1)?.kind).toBe("undefined");
  });
});
