# scilearn

Learn science through animation: every page is one **concept** (a piece of math or physics) with
text, theorems, live formulas, interactive 2D/3D widgets and exercises. Concepts link to each other
and form a **knowledge graph** you can explore. French first, i18n-ready.

## Stack
| Part | Tech |
|---|---|
| Site | Astro 7 (static), React islands, MDX, KaTeX |
| Widgets | Mafs (2D), React Three Fiber + drei (3D), Sigma.js 4 (graph) |
| API | Go, huma, GORM, goose, cobra, slog (health only in v0) |
| Dev | kind + Tilt, Kustomize, Taskfile, pinned Go tools |

Decisions and the reasons behind them: [docs/adr](docs/adr/README.md). Rules for contributors and agents: [AGENTS.md](AGENTS.md).

## Write a concept
```sh
./scripts/task concept:new -- energie-cinetique   # creates web/src/content/concepts/fr/energie-cinetique.mdx (draft)
./scripts/task web:dev                            # http://localhost:4321/fr/
```
```mdx
---
title: Énergie cinétique
summary: L'énergie due au mouvement, ½ m v².
domain: physics
prerequisites: [vitesse]
---

Un objet de masse $m$ à la [[vitesse]] $v$ possède l'énergie $E_c = \tfrac12 m v^2$.

> [!definition] Énergie cinétique
> $$
> E_c = \frac{1}{2} m v^2
> $$

<Quiz>
  Si la vitesse double, l'énergie cinétique…

  <Choice>double</Choice>
  <Choice correct>quadruple</Choice>
</Quiz>
```
Links `[[id]]`, callouts `> [!type]` and `$math$` follow Obsidian, so `web/src/content/concepts`
can be opened as a vault. The build fails on unknown links/prerequisites and prerequisite cycles.

## Develop
```sh
./scripts/task                     # list tasks
./scripts/task web:test web:check  # vitest, astro check + build
./scripts/task web:e2e             # Playwright e2e on the build (desktop + mobile)
./scripts/task lint test:cover     # Go lint, unit + integration (Docker) tests
./scripts/task cluster:up          # kind cluster "scilearn" + local registry
./scripts/task dev                 # Tilt: web :4321, api :8081, postgres :5433, UI :10351
```

## Configuration (API)
| Env | Flag | Default |
|---|---|---|
| `SCILEARN_ADDR` | `--addr` | `:8080` |
| `SCILEARN_DATABASE_URL` | `--database-url` | local dev Postgres |
| `SCILEARN_LOG_LEVEL` | `--log-level` | `info` |
| `SCILEARN_DOCS_ENABLED` | `--docs` | `true` |
| `SCILEARN_MAX_BODY_BYTES` | `--max-body-bytes` | `65536` |
| `SCILEARN_REQUEST_TIMEOUT` | `--request-timeout` | `15s` |
| `SCILEARN_RATE_LIMIT_RPS` / `_BURST` | `--rate-limit-rps` / `--rate-limit-burst` | `20` / `40` |
| `SCILEARN_SHUTDOWN_TIMEOUT` | `--shutdown-timeout` | `15s` |

Deployment: images `ghcr.io/unshade/scilearn-{api,web}` are released from `main`; environments
live in the homelab repo (ADR 0013).

## License
Copyright (C) 2026 Noé Steiner.

Everything in this repository — code **and** course content (texts, exercises, widgets) — is
licensed under the **GNU Affero General Public License v3.0 or later** (`AGPL-3.0-or-later`), see
[LICENSE](LICENSE) and ADR 0017. You may use, study, change and share it, including commercially,
but anything you build on it must stay under the same license, and if you run a modified version
for others over a network (e.g. host the site), you must offer them its complete source code.
