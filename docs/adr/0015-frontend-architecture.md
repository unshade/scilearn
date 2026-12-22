# 0015 — Frontend architecture: reusable layers

Status: Accepted

## Context
Courses are added often. Each new concept must be mostly MDX that configures existing pieces,
and a new widget must be assembled from shared parts, not copied from another widget.

## Decision
Layers, each depending only on the ones above it:

| Layer | Path | Contains | Rules |
|---|---|---|---|
| logic | `web/src/lib/` | expr (parse/compile/toTex/evaluate), calculus, physics, answers, graph, format | Pure TS, no React/DOM, **vitest test for every module** |
| primitives | `web/src/components/ui/` | shadcn/ui (owned) | ADR 0014; never hand-style controls |
| widget kit | `web/src/components/widget/` | `WidgetFrame` (controls / visual / readouts), `Readout`, `Feedback`, `useChallenge`, `useLocale`, `Slider`, `Tex`, `MorphTex` | Generic, no subject knowledge |
| 2D kit | `web/src/components/plot/` | `Plot2D` (Mafs defaults), `useCurvePoint`, `palette` (roles: curve, handle, secondary, result, wrong) | Widgets name roles, not colours |
| 3D kit | `web/src/components/three/` | `Scene3D` (lights, grid, orbit, demand frame loop) | Battery-friendly by default |
| exercises | `web/src/components/exercises/` | `Quiz`, `Choice`, `Explanation`, `NumericAnswer` (Astro, no React) | Available in every concept without import |
| widgets | `web/src/widgets/` | `FunctionMachine`, `DerivativeExplorer`, `TangentChallenge`, `VectorAddition`, `Projectile3D` | Compositions of the kits; **everything configurable through props** |
| content | `web/src/content/concepts/<lang>/` | one concept per MDX file | Configures widgets; no logic |

Rules for widgets:
- Mathematical inputs are **strings in the lib/expr syntax** (`expr="sin(x)"`,
  `functions={["x^2", "exp(x)"]}`), so authors never write JS. `parseOrThrow` makes a bad
  expression fail loudly (build/SSR error) instead of rendering nonsense.
- Ranges (`x`, `y`), initial values and exercise targets are props with sensible defaults; a widget
  rendered without props is a good demo.
- Text goes through `useLocale(lang)` (`t`, `num`, `decimal`); no hard-coded strings or number
  formatting.
- Exercise widgets use `useChallenge` + `Feedback`; layout uses `WidgetFrame`.
- Logic that is not about rendering goes to `lib/` with a test (e.g. derivatives are
  `lib/calculus.derivativeAt`, not inline maths in a component).
- Each widget has at least one Playwright test of its main interaction (`web/e2e/widgets.spec.ts`).

## Enforcement
`web/src/architecture.test.ts` (part of `pnpm test`) fails when: `lib/` imports React or
components; a `lib/` module has no test; a widget imports another widget; a kit imports widgets
or content; a native `<button>/<input>/<select>` appears outside `components/ui` (Astro exercise
components excepted, they use the shadcn classes); a widget skips `WidgetFrame`/`useLocale`.

## Consequences
+ A new concept usually needs no code: `<DerivativeExplorer client:visible functions={["ln(x)"]} x={[0, 5]} />`.
+ A new widget starts from `WidgetFrame` + a kit; its look and behaviour stay consistent.
− Widgets get `lang` as a prop (islands cannot share a React context); default is the default locale.
