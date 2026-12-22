# 0006 — Static-first site; v0 has no user state

Status: Accepted

## Context
Courses change often and are read far more than written. v0 is a private test for friends:
no accounts, everyone sees everything, exercises only tell the reader whether they understood.

## Decision
- The web app is **Astro, `output: "static"`**: every concept page is prerendered at build time.
  Only interactive widgets ship JavaScript (React islands, `client:visible`; the graph is
  `client:only`). The image serves `dist/` with static-web-server on distroless (ADR 0011).
- **No user state in v0.** Quizzes, numeric answers and interactive exercises are checked in the
  browser; nothing is sent or stored (not even in localStorage).
- The **Go API stays in the stack** (same architecture as snowmap, ADR 0001–0005) with health
  probes, Postgres and goose wired, and a baseline migration. It is where accounts, progress and
  spaced repetition will go. The web never calls it in v0.
- Routing in real environments: `/` → web, `/api/` → api, through the ingress. The static site
  has no server-side proxy.

## Consequences
+ Pages are fast on phones and cacheable; adding a concept never touches Go.
+ When progress arrives, the API stores it per concept id (the ids are the graph's, ADR 0008).
− Answers are visible in the page source: fine for self-checking, not for grading.
