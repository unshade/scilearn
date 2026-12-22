# 0005 — cobra CLI, configuration, Go tooling, Taskfile

Status: Accepted

## Decision
- One binary built on **cobra** with the standard layout: `main.go` at the module root (`api/main.go`) only builds the root command and handles signals; subcommands live in `api/cmd/` (`root.go`, `serve.go`, `migrate.go`): `serve`, `migrate up|down|status`. Commands take an injected environment map, so they are testable.
- Logging is **`log/slog` only** (JSON to stderr, level from `SCILEARN_LOG_LEVEL`). No `log`, `fmt.Print*` for diagnostics; GORM is routed through slog (`internal/database/logger.go`). Loggers are injected, not global.
- Config precedence: struct-tag defaults < `SCILEARN_*` environment < command-line flags. The environment is parsed with [caarlos0/env](https://github.com/caarlos0/env) v11 using the generics API (`env.ParseAsWithOptions[Config]`, tags `env:"…" envDefault:"…"`), then validated in `PersistentPreRunE`. Tests inject a `map[string]string` environment instead of touching the process env.
- No `panic` for error handling: functions return errors (even `config.Default()`), `main` logs them and exits 1. The only `panic` in the code base is in a test of the recovery middleware.
- Go dev tools are pinned in the separate `tools/` module via `tool` directives (task, golangci-lint v2, goose, mockgen, kind, gocovmerge) and run with `go tool -modfile=…/tools/go.mod` (needs a module root as cwd, hence `./scripts/task`). `CGO_ENABLED=0` for these builds.
- Scripting is **Taskfile** only (no Makefile). Dev env: kind + Tilt; deploy manifests: Kustomize `base` + `overlays/dev` (real environments: ADR 0013).
- Go version is pinned in `go.mod` (currently 1.27.5); CI reads it from there.

## Consequences
+ Reproducible tool versions, no global installs beyond Docker/kubectl/tilt/pnpm.
