// Tiny expression language shared by every widget: numbers, x, pi, + - * / ^, parentheses,
// implicit products ("2x", "3(x+1)", "2sin(x)") and the functions below. Widgets take
// functions as strings (`expr="sin(x)"`); `compile` evaluates them, `toTex` displays them.
// The AST node ids survive substitution and evaluation, so animations can morph each piece
// into what it becomes.

export type Op = "+" | "-" | "*" | "/" | "^";

export const functionNames = ["sin", "cos", "tan", "exp", "ln", "sqrt", "abs"] as const;
export type Fn = (typeof functionNames)[number];

export type Expr =
  | { id: number; kind: "num"; value: number; sub?: boolean; fresh?: boolean; symbol?: "pi" }
  | { id: number; kind: "var" }
  | { id: number; kind: "neg"; arg: Expr }
  | { id: number; kind: "call"; fn: Fn; arg: Expr }
  | { id: number; kind: "bin"; op: Op; left: Expr; right: Expr };

export type ParseResult = { ok: true; expr: Expr } | { ok: false; error: string };

const tokenRe = /\s*(\d+(?:[.,]\d+)?|sin|cos|tan|exp|ln|sqrt|abs|pi|x|[-+*/^()])/y;
const isFn = (t: string | undefined): t is Fn => (functionNames as readonly string[]).includes(t ?? "");

export function parse(source: string): ParseResult {
  const tokens: string[] = [];
  tokenRe.lastIndex = 0;
  let pos = 0;
  while (pos < source.length) {
    if (/^\s*$/.test(source.slice(pos))) break;
    tokenRe.lastIndex = pos;
    const m = tokenRe.exec(source);
    if (!m) return { ok: false, error: `unexpected "${source.slice(pos).trim()[0]}" at ${pos}` };
    tokens.push(m[1]);
    pos = tokenRe.lastIndex;
  }
  let i = 0;
  let nextId = 1;
  const peek = () => tokens[i];
  const id = () => nextId++;

  // expr := term (("+"|"-") term)*
  const expr = (): Expr | string => {
    let left = term();
    if (typeof left === "string") return left;
    while (peek() === "+" || peek() === "-") {
      const op = tokens[i++] as Op;
      const right = term();
      if (typeof right === "string") return right;
      left = { id: id(), kind: "bin", op, left, right };
    }
    return left;
  };
  // term := unary (("*"|"/") unary | implicit power)*
  const term = (): Expr | string => {
    let left = unary();
    if (typeof left === "string") return left;
    for (;;) {
      const t = peek();
      if (t === "*" || t === "/") {
        i++;
        const right = unary();
        if (typeof right === "string") return right;
        left = { id: id(), kind: "bin", op: t, left, right };
      } else if (t === "x" || t === "(" || t === "pi" || isFn(t)) {
        const right = power();
        if (typeof right === "string") return right;
        left = { id: id(), kind: "bin", op: "*", left, right };
      } else return left;
    }
  };
  // unary := "-" unary | power      (so -x^2 = -(x^2))
  const unary = (): Expr | string => {
    if (peek() === "-") {
      i++;
      const arg = unary();
      return typeof arg === "string" ? arg : { id: id(), kind: "neg", arg };
    }
    return power();
  };
  // power := primary ("^" unary)?
  const power = (): Expr | string => {
    const base = primary();
    if (typeof base === "string" || peek() !== "^") return base;
    i++;
    const exp = unary();
    return typeof exp === "string" ? exp : { id: id(), kind: "bin", op: "^", left: base, right: exp };
  };
  const primary = (): Expr | string => {
    const t = tokens[i++];
    if (t === undefined) return "unexpected end of expression";
    if (t === "x") return { id: id(), kind: "var" };
    if (t === "pi") return { id: id(), kind: "num", value: Math.PI, symbol: "pi" };
    if (isFn(t)) {
      if (tokens[i++] !== "(") return `"${t}" needs parentheses: ${t}(x)`;
      const arg = expr();
      if (typeof arg === "string") return arg;
      if (tokens[i++] !== ")") return 'missing ")"';
      return { id: id(), kind: "call", fn: t, arg };
    }
    if (/^\d/.test(t)) return { id: id(), kind: "num", value: Number(t.replace(",", ".")) };
    if (t === "(") {
      const inner = expr();
      if (typeof inner === "string") return inner;
      if (tokens[i++] !== ")") return 'missing ")"';
      return inner;
    }
    return `unexpected "${t}"`;
  };

  const result = expr();
  if (typeof result === "string") return { ok: false, error: result };
  if (i < tokens.length) return { ok: false, error: `unexpected "${tokens[i]}"` };
  return { ok: true, expr: result };
}

/** Replaces every x by `value` (marked `sub`, ids kept so x morphs into the number). */
export function substitute(e: Expr, value: number): Expr {
  switch (e.kind) {
    case "var":
      return { id: e.id, kind: "num", value, sub: true };
    case "num":
      return e;
    case "neg":
    case "call":
      return { ...e, arg: substitute(e.arg, value) };
    case "bin":
      return { ...e, left: substitute(e.left, value), right: substitute(e.right, value) };
  }
}

const fnImpl: Record<Fn, (v: number) => number> = {
  sin: Math.sin,
  cos: Math.cos,
  tan: Math.tan,
  exp: Math.exp,
  ln: (v) => (v > 0 ? Math.log(v) : NaN),
  sqrt: (v) => (v >= 0 ? Math.sqrt(v) : NaN),
  abs: Math.abs,
};

/** Fast evaluator for plotting: x -> f(x) (NaN outside the domain). */
export function compile(e: Expr): (x: number) => number {
  switch (e.kind) {
    case "num":
      return () => e.value;
    case "var":
      return (x) => x;
    case "neg": {
      const a = compile(e.arg);
      return (x) => -a(x);
    }
    case "call": {
      const a = compile(e.arg);
      const f = fnImpl[e.fn];
      return (x) => f(a(x));
    }
    case "bin": {
      const l = compile(e.left);
      const r = compile(e.right);
      switch (e.op) {
        case "+":
          return (x) => l(x) + r(x);
        case "-":
          return (x) => l(x) - r(x);
        case "*":
          return (x) => l(x) * r(x);
        case "/":
          return (x) => l(x) / r(x);
        case "^":
          return (x) => l(x) ** r(x);
      }
    }
  }
}

/** Parses or throws: for expressions written by authors in MDX, where an error must fail loudly. */
export function parseOrThrow(source: string): Expr {
  const r = parse(source);
  if (!r.ok) throw new Error(`invalid expression "${source}": ${r.error}`);
  return r.expr;
}

export type StepKind = "paren" | "fn" | "neg" | "pow" | "mul" | "add";

export type EvalStep = { kind: StepKind; expr: Expr };

export type Evaluation = { ok: true; steps: EvalStep[]; value: number } | { ok: false; steps: EvalStep[]; error: "undefined" };

const order: StepKind[] = ["paren", "fn", "pow", "neg", "mul", "add"];

/** Evaluates a numeric expression one class of operations at a time (school order:
 *  parentheses, powers, signs, products/quotients, sums/differences). Each step keeps the id
 *  of every reduced node on its result. */
export function evaluate(e: Expr): Evaluation {
  const steps: EvalStep[] = [];
  let current = e;
  while (current.kind !== "num") {
    const ready: { node: Expr; kind: StepKind }[] = [];
    collectReady(current, null, ready);
    const kind = order.find((k) => ready.some((r) => r.kind === k))!;
    const targets = new Set(ready.filter((r) => r.kind === kind).map((r) => r.node.id));
    let failed = false;
    current = mapNodes(unfresh(current), (n) => {
      if (!targets.has(n.id)) return n;
      const v = compute(n);
      if (!Number.isFinite(v)) failed = true;
      return { id: n.id, kind: "num", value: v, fresh: true };
    });
    if (failed) return { ok: false, steps, error: "undefined" };
    steps.push({ kind, expr: current });
  }
  return { ok: true, steps, value: current.value };
}

function collectReady(n: Expr, parent: Expr | null, out: { node: Expr; kind: StepKind }[]) {
  if (n.kind === "call") {
    if (n.arg.kind === "num") out.push({ node: n, kind: "fn" });
    else collectReady(n.arg, n, out);
  } else if (n.kind === "neg") {
    if (n.arg.kind === "num") out.push({ node: n, kind: "neg" });
    else collectReady(n.arg, n, out);
  } else if (n.kind === "bin") {
    if (n.left.kind === "num" && n.right.kind === "num") {
      const kind: StepKind = n.op === "^" ? "pow" : n.op === "*" || n.op === "/" ? "mul" : "add";
      out.push({ node: n, kind: parent && needsParens(n, parent, side(n, parent)) ? "paren" : kind });
    } else {
      collectReady(n.left, n, out);
      collectReady(n.right, n, out);
    }
  }
}

function compute(n: Expr): number {
  if (n.kind === "neg" && n.arg.kind === "num") return clean(-n.arg.value);
  if (n.kind === "call" && n.arg.kind === "num") return clean(fnImpl[n.fn](n.arg.value));
  if (n.kind !== "bin" || n.left.kind !== "num" || n.right.kind !== "num") return NaN;
  const a = n.left.value;
  const b = n.right.value;
  switch (n.op) {
    case "+":
      return clean(a + b);
    case "-":
      return clean(a - b);
    case "*":
      return clean(a * b);
    case "/":
      return b === 0 ? NaN : clean(a / b);
    case "^":
      return clean(a ** b);
  }
}

const clean = (v: number) => (Number.isFinite(v) ? Number(v.toPrecision(12)) : v);

const unfresh = (n: Expr): Expr => mapNodes(n, (m) => (m.kind === "num" && m.fresh ? { ...m, fresh: false } : m));

function mapNodes(n: Expr, f: (n: Expr) => Expr): Expr {
  const mapped = f(n);
  if (mapped !== n) return mapped;
  if (n.kind === "neg" || n.kind === "call") return { ...n, arg: mapNodes(n.arg, f) };
  if (n.kind === "bin") return { ...n, left: mapNodes(n.left, f), right: mapNodes(n.right, f) };
  return n;
}

// ---------- LaTeX ----------

export interface TexOptions {
  /** Wrap pieces in \htmlClass{k-<id>} for morphing (needs KaTeX `trust`). */
  tag?: boolean;
  /** Decimal separator ("," in French). */
  decimal?: "," | ".";
  /** Extra class on x / substituted values (e.g. "hl" to highlight them). */
  varClass?: string;
}

const prec = (n: Expr): number =>
  n.kind === "bin" ? (n.op === "+" || n.op === "-" ? 1 : n.op === "^" ? 4 : 2) : n.kind === "neg" ? 3 : 5;
// sin/cos/… are written with explicit parentheses; sqrt and abs have their own delimiters.
const callTex: Record<Fn, (a: string) => string> = {
  sin: (a) => `\\sin\\left(${a}\\right)`,
  cos: (a) => `\\cos\\left(${a}\\right)`,
  tan: (a) => `\\tan\\left(${a}\\right)`,
  ln: (a) => `\\ln\\left(${a}\\right)`,
  exp: (a) => `e^{${a}}`,
  sqrt: (a) => `\\sqrt{${a}}`,
  abs: (a) => `\\left|${a}\\right|`,
};

const side = (n: Expr, parent: Expr): "left" | "right" | "only" =>
  parent.kind === "bin" ? (parent.left === n ? "left" : "right") : "only";

function needsParens(n: Expr, parent: Expr, pos: "left" | "right" | "only"): boolean {
  if (parent.kind === "bin" && parent.op === "/") return false; // \frac groups already
  if (n.kind === "num" && n.value < 0) return pos !== "left" || (parent.kind === "bin" && parent.op === "^");
  if (parent.kind === "call") return false; // the function's own delimiters group the argument
  if (parent.kind === "neg") return n.kind === "neg" || (n.kind === "bin" && prec(n) <= 2);
  if (parent.kind !== "bin") return false;
  if (parent.op === "^") return pos === "left" ? n.kind !== "num" && n.kind !== "var" && !(n.kind === "call" && (n.fn === "sqrt" || n.fn === "abs")) : false;
  const p = prec(parent);
  const c = prec(n);
  if (c < p) return true;
  return c === p && pos === "right" && (parent.op === "-" || parent.op === "/");
}

const leftmost = (n: Expr): Expr => (n.kind === "bin" ? leftmost(n.left) : n);
const rightmost = (n: Expr): Expr => (n.kind === "bin" && n.op !== "^" ? rightmost(n.right) : n.kind === "bin" ? leftmost(n.left) : n);
const hasVar = (n: Expr): boolean =>
  n.kind === "var" || (n.kind === "neg" || n.kind === "call" ? hasVar(n.arg) : n.kind === "bin" ? hasVar(n.left) || hasVar(n.right) : false);

/** Numbers in formulas: at most 4 decimals (3.14159… shows as 3.1416). */
export function formatNumber(v: number, decimal: "," | "." = "."): string {
  const s = String(Number(clean(v).toFixed(4)));
  return decimal === "," ? s.replace(".", "{,}") : s;
}

export function toTex(e: Expr, opt: TexOptions = {}): string {
  const tag = (id: number | string, body: string, extra = "") =>
    opt.tag ? `\\htmlClass{k-${id}${extra ? ` ${extra}` : ""}}{${body}}` : body;
  const go = (n: Expr, parent: Expr | null): string => {
    const inner = render(n);
    return parent && needsParens(n, parent, side(n, parent)) ? `\\left(${inner}\\right)` : inner;
  };
  const render = (n: Expr): string => {
    switch (n.kind) {
      case "num":
        return tag(n.id, n.symbol === "pi" ? "\\pi" : formatNumber(n.value, opt.decimal), [n.sub && "sub", n.sub && opt.varClass, n.fresh && "res"].filter(Boolean).join(" "));
      case "var":
        return tag(n.id, "x", opt.varClass ?? "");
      case "neg":
        return tag(n.id, `${tag(`s${n.id}`, "-")}${go(n.arg, n)}`);
      case "call":
        return tag(n.id, callTex[n.fn](go(n.arg, n)));
      case "bin": {
        const l = go(n.left, n);
        const r = go(n.right, n);
        if (n.op === "/") return tag(n.id, `\\frac{${l}}{${r}}`);
        if (n.op === "^") return tag(n.id, `{${l}}^{${r}}`);
        let sym: string = n.op;
        if (n.op === "*") {
          const lr = rightmost(n.left);
          const rl = leftmost(n.right);
          const implicit =
            lr.kind === "num" && !lr.sub &&
            (rl.kind === "var" || (rl.kind === "num" && rl.symbol === "pi") || rl.kind === "call" || (needsParens(n.right, n, "right") && hasVar(n.right)));
          sym = implicit ? "" : "\\times";
        }
        // "\\pi x": a space keeps a command name from swallowing the next letter.
        const join = /\\[a-zA-Z]+$/.test(l) ? " " : "";
        return tag(n.id, sym ? `${l} ${tag(`o${n.id}`, sym)} ${r}` : `${l}${join}${r}`);
      }
    }
  };
  return render(e);
}

// ---------- function machine stages ----------

export type StageKind = "intro" | "enter" | "substitute" | StepKind | "result" | "undefined";

export interface Stage {
  kind: StageKind;
  tex: string;
  /** Where the input chip is: waiting on the left, inside the machine, or consumed. */
  chip: "left" | "inside" | "gone";
  /** Shown on the input chip: "x" or the value. */
  chipValue: "x" | number;
  output?: number;
}

/** The storyboard of "x goes into f, then a value replaces x and the formula is evaluated". */
export function machineStages(e: Expr, x: number, name = "f", decimal: "," | "." = "."): Stage[] {
  const lhs = (arg: string) => `\\htmlClass{k-name}{${name}}\\htmlClass{k-po}{(}${arg}\\htmlClass{k-pc}{)} \\htmlClass{k-eq}{=} `;
  const xArg = (cls = "") => `\\htmlClass{k-arg${cls ? ` ${cls}` : ""}}{x}`;
  const vArg = `\\htmlClass{k-arg sub}{${formatNumber(x, decimal)}}`;
  const stages: Stage[] = [
    { kind: "intro", tex: lhs(xArg()) + toTex(e, { tag: true, decimal }), chip: "left", chipValue: "x" },
    { kind: "enter", tex: lhs(xArg("hl")) + toTex(e, { tag: true, decimal, varClass: "hl" }), chip: "inside", chipValue: "x" },
  ];
  const substituted = substitute(e, x);
  stages.push({ kind: "substitute", tex: lhs(vArg) + toTex(substituted, { tag: true, decimal }), chip: "inside", chipValue: x });
  const ev = evaluate(substituted);
  for (const s of ev.steps) stages.push({ kind: s.kind, tex: lhs(vArg) + toTex(s.expr, { tag: true, decimal }), chip: "inside", chipValue: x });
  const last = stages[stages.length - 1];
  if (ev.ok) stages.push({ kind: "result", tex: last.tex, chip: "gone", chipValue: x, output: ev.value });
  else stages.push({ kind: "undefined", tex: last.tex, chip: "inside", chipValue: x });
  return stages;
}
