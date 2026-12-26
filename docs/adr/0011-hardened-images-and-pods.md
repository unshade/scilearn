# 0012 — Hardened images and pods

Status: Accepted

## Decision
**Images**
- Runtime bases are distroless and run as the numeric non-root user `65532`: `static-debian12:nonroot` for both images: the Go API (static binary, `-trimpath -ldflags "-s -w"`) and the web image, which is the static Astro build served by the [static-web-server](https://static-web-server.net) binary (Rust, static) copied from its pinned image. No shell, no package manager (verified: `docker run --entrypoint /bin/sh` fails).
- Every base image (including `postgres`) is pinned by **digest**; Dependabot (`docker` ecosystem) proposes updates. The web build stage runs on `node:22-bookworm-slim`; nothing from Node reaches the runtime image.
- Caching (`web/sws.toml`): pages and `graph.json` are `Cache-Control: no-cache` (revalidated with
  ETag/Last-Modified, cheap 304s) so a deploy shows at once; only content-hashed `/_astro/*`
  assets are `immutable` for a year. static-web-server's built-in cache headers are disabled
  because they give HTML `max-age=86400` (browsers then show day-old pages).
- `.dockerignore` keeps `node_modules`, `dist`, `.astro` and coverage out of the build context.
- Images are built for `linux/amd64` and `linux/arm64`, pushed with SBOM and max provenance, scanned with Trivy (fixable HIGH/CRITICAL fail the build, before the push) and signed keyless with cosign by digest.

**Pods** (`deploy/k8s/base`)
- Pod: `runAsNonRoot`, fixed uid/gid, `seccompProfile: RuntimeDefault`, `automountServiceAccountToken: false`.
- Containers: `readOnlyRootFilesystem`, `allowPrivilegeEscalation: false`, `capabilities.drop: [ALL]`, memory limits. Writable paths are explicit `emptyDir`s (postgres: `/var/run/postgresql`, `/tmp`; data on its PVC). api and web need none.
- Postgres runs as uid/gid 70 (the image's `postgres` user) with `fsGroup: 70`, so it never starts as root.
- NetworkPolicies: default deny ingress; postgres only from api; web and api open on their port (both are public entry points behind the ingress, ADR 0006).

## Not done / limits
- No egress policy yet (nothing needs the internet in v0; add a deny-all egress in the homelab repo).
- NetworkPolicy is enforced only if the cluster's CNI does so; we did not verify it on the kind cluster.
- No CPU limits (avoids throttling); requests only.
- Pod Security Admission labels on the namespace are not set yet.
