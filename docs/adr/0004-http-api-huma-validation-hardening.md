# 0004 — HTTP API: huma, validation, resolvers, hardening

Status: Accepted

References: huma [request validation](https://huma.rocks/features/request-validation/), [resolvers](https://huma.rocks/features/request-resolvers/), [request limits](https://huma.rocks/features/request-limits/).

## Decision
**Inputs/outputs are structs, the standard huma way** (`path:`, `query:`, `header:`, `Body`), never hand-parsed.

**Validation order of preference**
1. Native schema tags on every field: `minLength`/`maxLength`, `minimum`/`maximum`, `pattern`+`patternDescription`, `enum`, `format`, `default`, `minItems`/`maxItems`… Every string has a `maxLength`, every number a range, every array a `maxItems`, every list endpoint a `maximum` page size.
2. **Resolvers** (`huma.ResolverWithPath` on the struct, with a `var _ huma.ResolverWithPath = (*T)(nil)` assertion) only for rules tags cannot express: cross-field checks, blank-after-trim. Return *all* errors at once with `Location: prefix.With("field")`.
3. Business invariants are re-checked in the service/domain (defence in depth; the HTTP layer is not the only caller).

**Hardening** (all configurable via `SCILEARN_*` env / flags; see `internal/config`)
- Huma strict mode kept: unknown JSON fields are rejected (`additionalProperties: false`); list operations set `RejectUnknownQueryParameters: true`.
- Body size: per-operation `MaxBodyBytes` on write operations plus a global `http.MaxBytesReader` backstop (`MaxBodyBytes`, default 64 KiB).
- `http.Server` timeouts: ReadHeader 5s, Read 15s, Write 30s, Idle 60s, `MaxHeaderBytes` 16 KiB.
- Per-request context deadline (`RequestTimeout`, default 15s) so DB calls are cancelled.
- Per-IP token-bucket rate limit (429 + `Retry-After`). Keyed on `RemoteAddr`; behind an ingress, the proxy must provide real client addresses (e.g. PROXY protocol / `X-Forwarded-For` handling must be added deliberately, never trusted by default).
- Panic recovery, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`.
- Unexpected errors become an opaque 500 (logged server-side); domain errors map to 404/409/422.
- OpenAPI docs are switchable (`SCILEARN_DOCS_ENABLED=false` in prod).
- Containers run non-root, read-only rootfs, all capabilities dropped.

## Consequences
+ Documented, machine-readable contract; one place per concern. − Rate limiting is in-memory per replica (acceptable until a shared limiter is needed).
