# 0014 — Where deploy assets live

Status: Accepted

## Decision
- **This repo** keeps what is needed to build and develop the app: Dockerfiles, `deploy/k8s/base` (api, web, ingress network policies: the app only) and `deploy/k8s/overlays/dev` (adds a throwaway Postgres and dev-only secrets, used by Tilt/kind and rendered in CI). There is no prod overlay here.
- **The homelab repo** (GitOps, Flux) owns every real environment: namespace, shared CNPG database/role, SOPS secrets, egress network policies, HTTPRoute and hostname. It pins images by `tag@digest`; Renovate proposes bumps when a release publishes new images. Nothing in this repo reaches into a cluster.
- **Contract between the two:** the app expects a Secret `scilearn-database` with key `database-url` (a Postgres URL) in its namespace, and listens on api:8080 / web:4321. The ingress routes `/` to web and `/api/` to api (the static site has no server to proxy through, ADR 0006). Migrations run as an init container of the api pod.
- Postgres in `base` was removed: it is dev-only; clusters bring their own (CNPG in the homelab).

## Why
A prod overlay here would duplicate (and drift from) the cluster repo's own conventions (SOPS, Flux, Renovate, shared Postgres, gateway). One place per environment keeps secrets and hostnames out of the app repo.

## Consequence for versions
Deploying to a few friends does not make this 1.0: while `0.x` we accept breaking changes and database wipes; migrations are not kept backward compatible and the homelab database may simply be recreated.
