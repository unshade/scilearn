# 0009 — Interactive widgets and exercises

Status: Accepted (layering and file locations: ADR 0015)

## Decision
- **Widgets** are React components in `web/src/widgets/`, reusable across concepts, hydrated with
  `client:visible` (JS loads only when scrolled to):
  - 2D math: **Mafs** (plots, draggable points with constraints, vectors);
  - 3D: **React Three Fiber** + drei (`frameloop="demand"` when idle, to spare batteries);
  - live formulas: `components/widget/Tex.tsx` (KaTeX at runtime; prose math stays build-time);
  - **animated formulas** (Manim-like): `components/widget/MorphTex.tsx` renders KaTeX with pieces tagged
    `\htmlClass{k-<key>}{…}`; on change, pieces with the same key glide and scale (FLIP), groups
    that become one piece (`3²` → `9`) cross-fade into it, substituted values can fly in from a
    source element, the rest cross-fades. Ease-in-out like Manim's `smooth`; reduced motion
    respected. Keys come from `lib/expr.ts`: a small parser (numbers, x, + − × ÷ ^, parentheses,
    implicit products) whose AST ids survive substitution and step-by-step evaluation
    (parentheses, powers, signs, products, sums);
  - `widgets/FunctionMachine.tsx`: `<FunctionMachine expr="x^2 + 2x" value={3} />` — x enters the
    machine, a value replaces every x, the formula is evaluated step by step, the image comes out;
    step / back / autoplay, any input value;
  - inputs: `components/widget/Slider.tsx`.
  The maths/physics behind a widget lives in `src/lib` as pure functions with tests
  (`calculus.ts`, `physics/projectile.ts`), not inside components.
- **Exercises**:
  - `<Quiz>` with `<Choice correct>` and `<Explanation>`, `<NumericAnswer answer tolerance unit>`:
    Astro components plus a small script, no framework; questions and choices are Markdown, so
    math renders at build time. Numbers accept `2,5`, `2.5` and `1/3` (`lib/answers.ts`).
  - Interactive exercises are widgets in exercise mode (e.g. `TangentChallenge`,
    `Projectile3D target=…`).
- Widget UI strings come from `src/i18n/ui.ts`; widgets take an optional `lang` prop
  (default locale otherwise).
- Decimal commas inside live TeX are written `{,}` automatically by `Tex`.

## Consequences
+ Most new concepts need only MDX and existing widgets; a new widget is one component + tested lib.
− three.js pages download ~1 MB of JS (lazy, only on pages with 3D). Measure before adding more 3D.
