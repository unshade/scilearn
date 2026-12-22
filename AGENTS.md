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
- Widgets are imported and hydrated: `import X from "../../../widgets/X"` then `<X client:visible />`. Existing: `DerivativeExplorer`, `TangentChallenge`, `VectorAddition`, `Projectile3D`, `FunctionMachine expr="…" value={…}`.
- Formula animations: build on `components/MorphTex.tsx` (tag pieces with `\htmlClass{k-<key>}`); for "plug a value into f(x)" use `lib/expr.ts` + `FunctionMachine`. Check animations with frozen frames (pause `document.getAnimations()` at set times), not plain screenshots.
- A new domain (subject) = entry in `web/src/lib/domains.ts` + `domain.<id>` string in `web/src/i18n/ui.ts`.

## Web code (ADR 0006, 0009)
- Static site: no server code, no user state in v0 (no fetch to the API, no localStorage).
- Widgets in `web/src/widgets/`, shared UI in `web/src/components/`. Maths/physics logic goes in `web/src/lib` as pure functions **with a vitest test**, never only inside a component.
- Every UI string goes through `useTranslations` (`web/src/i18n/ui.ts`); no hard-coded French in components.
- UI controls are shadcn/ui (ADR 0014): React widgets import `@/components/ui/*`; Astro components use `buttonVariants()` / `inputClassName`. Never hand-style buttons, inputs, sliders or selects; add missing ones with `pnpm dlx shadcn@latest add <name>` (check the diff). Neutral theme: no accent colour in the UI.
- Layout is Obsidian-like and light only: icon ribbon + file explorer (`components/Sidebar.astro`), notes in the centre, graph view full-bleed (`<Base wide>`). Colours live in `styles/app.css` variables.
- Keep phones in mind: `client:visible`, `frameloop="demand"` for idle 3D, layout computed at build time.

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
