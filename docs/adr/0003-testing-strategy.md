# 0003 — Testing strategy and conventions

Status: Accepted

## Decision
Two levels, separated by a build tag, both producing coverprofiles merged in CI (`task cover:merge`, gocovmerge).

**Unit** (no tag) — `task test:unit`
- Plain `testing` + **testify** (`require` for preconditions/errors that stop the test, `assert` for checks).
- Dependencies are **mockgen/gomock** mocks of interfaces. No database, no network, no Docker.

**Integration** (`//go:build integration`) — `task test:integration`
- File suffix `_integration_test.go`, first line `//go:build integration`.
- Test function names start with `TestIntegration` (the task runs `-run TestIntegration`).
- Real Postgres via **testcontainers** (`internal/testutil/pgtest`, tagged `integration`).

**Structure** (both levels)
- One top-level test per function/method under test, named `Test<Unit>` — e.g. `TestProgressServiceSave`, `TestControllerList`, `TestIntegrationProgressRepositoryUpdate`. (Go requires the `Test` prefix.)
- Every case is a `t.Run("what happens", ...)`, either written out or driven by a table slice with `for _, tt := range tests { t.Run(tt.name, ...) }`.
- Tests live in the external package (`package foo_test`) and exercise the public API.
- Arrange / act / assert separated by blank lines. Create mocks per sub-test (`gomock.NewController(t)`); a mock with no `EXPECT()` asserts "must not be called".
- Use `t.Context()` and `httptest.NewRequestWithContext` (the `noctx` linter enforces it).
- Controllers are tested through `humatest` so schema validation, resolvers and limits are exercised for real.

## Consequences
**Web** (`web/`, vitest, `task web:test`)
- Pure logic lives in `web/src/lib` and `web/src/markdown` (graph, layout, answer checking, physics, remark plugins) and has a `*.test.ts` next to it.
- `pnpm build` is a test too: it fails on invalid frontmatter, unknown `[[links]]`, unknown prerequisites and prerequisite cycles (ADR 0007/0008).

## Consequences
+ Fast unit loop; real-DB confidence in CI. Coverage excludes `mocks/` and `testutil/`.
