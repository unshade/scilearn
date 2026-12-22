# 0009 — Interactive widgets and exercises

Status: Accepted

## Decision
- **Widgets** are React components in `web/src/widgets/`, reusable across concepts, hydrated with
  `client:visible` (JS loads only when scrolled to):
  - 2D math: **Mafs** (plots, draggable points with constraints, vectors);
  - 3D: **React Three Fiber** + drei (`frameloop="demand"` when idle, to spare batteries);
  - live formulas: `components/Tex.tsx` (KaTeX at runtime; prose math stays build-time);
  - inputs: `components/Slider.tsx`.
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
