# 0002 — Persistence: GORM behind repository interfaces, goose migrations

Status: Accepted (inherited from scilearn). v0 has only a baseline migration (ADR 0006).

## Decision
- Postgres only. Repository implementations (same package as their interface) use **GORM** (`gorm.io/driver/postgres`), opened in `internal/database` with `TranslateError: true` so unique violations surface as `gorm.ErrDuplicatedKey` and are mapped to `domain.ErrConflict`.
- GORM models are private to the `repository` package and mapped to/from domain types; domain structs carry no gorm tags.
- Schema is owned by **goose** SQL migrations embedded in `internal/database/migrations` (`NNNNN_name.sql`, with `-- +goose Up/Down`). GORM `AutoMigrate` is never used.
- Migrations run via `scilearn migrate up|down|status` — in Kubernetes as an `initContainer` of the api Deployment, not at server start.
- Repositories are **not** unit-tested with SQL mocks; they are covered by integration tests against real Postgres (testcontainers).

## Consequences
+ Real SQL behaviour is tested; schema changes are reviewable SQL.
− Integration tests need Docker.
