# 0008 — The knowledge graph

Status: Accepted

## Decision
- Nodes are concepts of one locale. Two kinds of edges:
  - **prerequisite** (from frontmatter): `prerequisite → concept`, drawn as an arrow; must form a
    DAG;
  - **mention** (from `[[links]]` in the body): `concept → linked concept`, drawn thin, only when
    no prerequisite already relates the pair.
- `src/lib/graph.ts` builds the graph and returns every error (unknown prerequisite or link,
  self-prerequisite, cycles). `src/lib/concepts.ts` throws on errors, so **an inconsistent graph
  fails the build**.
- Concept pages show prerequisites, "go further" (dependents) and backlinks (mentions). The home
  page lists concepts per domain in learning order (prerequisites first).
- The graph page uses **Sigma.js 4** (WebGL; handles thousands of nodes). The ForceAtlas2 layout
  is computed **at build time** (`src/lib/layout.ts`, deterministic start), so the client only
  draws. Hover highlights neighbours, click opens the concept, `?focus=<id>` centres one.
- `/<lang>/graph.json` exposes the graph for tooling and the future API.

## Consequences
+ Adding a concept and its prerequisites updates every page and the graph; nothing to maintain by hand.
− Sigma 4's styles replace its defaults: node/edge attribute bindings are declared explicitly in
  `KnowledgeGraph.tsx`.
