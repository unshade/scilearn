# AGENTS.md — rules for AI agents and contributors

Read `docs/adr/` first; this file is the short version. If you make a structural decision, add an ADR and update this file and the README in the same change.

## Layout
`web/` Astro site (content, widgets, graph) · `api/` Go (module `github.com/unshade/scilearn/api`; `main.go` + `cmd/`) · `tools/` Go tool module · `deploy/{k8s,kind}` · `Tiltfile` · `Taskfile.yml` · `docs/adr/`.

## Commands (pinned tools only; never install globals)
```sh
./scripts/task concept:new -- <id>   # new concept skeleton (draft)
./scripts/task web:test              # vitest
./scripts/task web:check             # astro check + build (validates content and graph)
./scripts/task web:e2e               # Playwright on the build (desktop + mobile)
./scripts/task generate lint test:cover k8s:validate   # Go
./scripts/task cluster:up && ./scripts/task dev        # kind + Tilt (web 4321, api 8081, pg 5433, UI 10351)
```
Before finishing: `web:test`, `web:check`, `web:e2e` (add/adjust a spec in `web/e2e/` for every user-visible change), and for Go changes `generate`, `lint`, `test:cover`; for deploy/Docker changes also `tilt ci` and curl the port-forwards.

## Content (ADR 0007, 0008, 0010)
- One concept = one file `web/src/content/concepts/<lang>/<id>.mdx`; the file name is the id. Keep concepts small; split instead of growing a chapter.
- Frontmatter: `title`, `summary`, `domain`, `tags`, `prerequisites` (ids, no cycles), `draft`.
- Obsidian syntax: `[[id]]` / `[[id|text]]`, callouts `> [!definition] Title` (`theorem`, `property`, `proof`, `example`, `note`, `tip`, `warning`, `intuition`; `[!proof]-` folds), `$…$` inline. Display math: `$$` on its own line before and after (a one-line `$$…$$` renders inline).
- Exercises need no import: `<Quiz>` + `<Choice correct>` + `<Explanation>`, `<NumericAnswer answer={…} tolerance={…} unit="…">`. Leave blank lines between JSX blocks and Markdown paragraphs.
- Widgets are imported and hydrated: `import X from "../../../widgets/X"` then `<X client:visible … />`. Catalogue (all props optional unless noted):
  - `FunctionMachine expr="x^2 + 2x" value={3} name="f"` — x enters f, a value replaces x, step-by-step evaluation.
  - `DerivativeExplorer functions={["x^2", "sin(x)"]} x={[-3, 3]} y={[-3, 5]} a={1} h={1.5}` — secant → tangent.
  - `TangentChallenge slope={2}` (required) `expr="x^2" tolerance={0.15} start={-1.5} x y` — drag to the slope.
  - `VectorAddition u={[3, 1]} v={[1, 2]} x y` — parallelogram rule.
  - `Projectile3D speed angle gravity`, exercise: `fixedSpeed={15} target={20} tolerance={1}`.
- A new domain (subject) = entry in `web/src/lib/domains.ts` + `domain.<id>` string in `web/src/i18n/ui.ts`.

## Web code (ADR 0006, 0009, 0014, 0015)
- Static site: no server code, no user state in v0 (no fetch to the API, no localStorage).
- **Layers** (ADR 0015): `lib/` pure logic with tests → `components/ui/` shadcn → `components/widget/` kit (`WidgetFrame`, `Readout`, `Feedback`, `useChallenge`, `useLocale`, `Slider`, `Tex`, `MorphTex`) → `components/plot/` (`Plot2D`, `useCurvePoint`, `palette`) / `components/three/` (`Scene3D`) → `widgets/` compositions → MDX content.
- `web/src/architecture.test.ts` enforces the layering; if it fails, fix the design, do not loosen the test without an ADR.
- **Reuse before writing**: a new concept configures existing widgets through props; a new widget is built from the kits (never copy another widget's code). If two widgets need the same thing, move it into a kit.
- Widget props are data, not code: functions as lib/expr strings (`expr="x^2 + 1"`, numbers, x, pi, + - * / ^, sin cos tan exp ln sqrt abs), ranges `x={[a, b]}`, initial values, exercise targets; parse with `parseOrThrow`. Defaults make the widget a good demo.
- Maths/physics logic goes in `web/src/lib` as pure functions **with a vitest test**, never only inside a component.
- Every UI string goes through `useLocale(lang)` / `useTranslations`; no hard-coded French or number formatting in components. Colours by role from `plot/palette`.
- UI controls are shadcn/ui (ADR 0014): React widgets import `@/components/ui/*`; Astro components use `buttonVariants()` / `inputClassName`. Never hand-style buttons, inputs, sliders or selects; add missing ones with `pnpm dlx shadcn@latest add <name>` (check the diff). Neutral theme: no accent colour in the UI.
- Layout is Obsidian-like and light only: icon ribbon + file explorer (`components/Sidebar.astro`), notes in the centre, graph view full-bleed (`<Base wide>`).
- Formula animations: `components/widget/MorphTex.tsx` (tag pieces with `\htmlClass{k-<key>}`); "plug a value into f(x)": `FunctionMachine`. Check animations with frozen frames (pause `document.getAnimations()` at set times), not plain screenshots.
- Keep phones in mind: `client:visible`, `Scene3D` idles with `frameloop="demand"`, layout computed at build time.

## Go (ADR 0001–0005)
- Flow controller (`internal/api/<res>`) → service → repository (interface + GORM impl in one package); `internal/app` is the only wiring point; constructor-injected interfaces, no globals/`init()`.
- **Never `panic` for errors**: return them and handle them; `main` logs and exits 1.
- Every implementation asserts its interface (`var _ Iface = (*impl)(nil)`); every interface has a `//go:generate` mockgen line.
- huma structs with native validation tags; every string `maxLength`, every number a range; writes set `MaxBodyBytes`.
- Tests: `Test<Unit>` + `t.Run` per case, testify, external `_test` packages; integration tests `//go:build integration`, `TestIntegration…`, testcontainers Postgres.
- Schema only through goose migrations in `internal/database/migrations`. Logging: `log/slog` only, injected.

## License (ADR 0017)
- AGPL-3.0-or-later for code and course content; contributions under the same terms. Only add dependencies with AGPL-compatible licenses (MIT, BSD, Apache-2.0, ISC, MPL-2.0, LGPL, GPL-3.0, AGPL-3.0); never copy code or texts whose license is unknown.

## Git, releases, deploy (ADR 0011–0013)
- Never push to `main` once CI exists: branch, PR, squash-merge with a conventional-commit title.
- Images distroless, non-root 65532, bases pinned by digest; pods keep the base security context.
- `deploy/k8s` holds base + dev only; real environments live in the homelab repo (contract: Secret `scilearn-database`/`database-url`). While 0.x, breaking changes and DB wipes are fine.
- Scripting: Taskfile only, no Makefile. Quote Taskfile cmds containing `{{`.
