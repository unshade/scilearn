# 0013 — Branching, conventional commits and releases

Status: Accepted

## Workflow
- `main` is never pushed to directly. Work happens on a branch (`feat/...`, `fix/...`, `chore/...`) and lands through a pull request, **squash-merged only**; the PR title becomes the commit on `main`.
- Commits and PR titles follow [Conventional Commits](https://www.conventionalcommits.org). The `pr-title` workflow enforces it on the title.
- CI (`ci`) must be green: lint, generate, unit, integration, coverage merge, web, k8s render, image build + scan.

## Releases
- On every green `ci` run on `main`, the `release` workflow runs **release-it** (`@release-it/conventional-changelog`, config `.release-it.cjs`). It computes the next version from the commits since the last tag, creates the `vX.Y.Z` tag and a GitHub release with generated notes. It never commits to `main`, so no bypass of branch rules is needed.
- Bump rules while `0.x`: `feat` → minor, `fix`/`perf`/`revert` → patch, breaking (`!` or `BREAKING CHANGE`) → minor. From `1.0.0`, breaking → major. `docs`, `chore`, `ci`, `test`, `refactor`, `style`, `build` alone release nothing.
- For a release, the same workflow builds, scans, pushes and signs `ghcr.io/unshade/scilearn-api` and `scilearn-web` (tags `X.Y.Z`, `X.Y`, `latest`). It is one workflow because tags created with `GITHUB_TOKEN` do not trigger other workflows.
- Dry run locally: `task release:dry`.

## Not enforced by GitHub
Branch protection and rulesets are unavailable on a private repo of a free account, so "PR only" and "CI must pass" are conventions until the repo is public or the plan changes. The repo settings do force squash merges and delete merged branches.

## Not done
Nothing deploys automatically: the homelab repo pins released versions (ADR 0013).
