// The knowledge graph: one node per concept, prerequisite edges (prerequisite -> concept)
// and mention edges (concept -> concept it links to with [[...]]). Pure, unit-tested.

export interface ConceptMeta {
  id: string;
  title: string;
  summary: string;
  domain: string;
  level: number;
  prerequisites: string[];
  links: string[];
}

export type EdgeKind = "prerequisite" | "mention";

export interface GraphEdge {
  source: string;
  target: string;
  kind: EdgeKind;
}

export interface ConceptGraph {
  nodes: ConceptMeta[];
  edges: GraphEdge[];
}

/** Builds the graph and returns every consistency error (empty = valid). */
export function buildGraph(concepts: ConceptMeta[]): { graph: ConceptGraph; errors: string[] } {
  const ids = new Set(concepts.map((c) => c.id));
  const errors: string[] = [];
  const edges: GraphEdge[] = [];
  const prereqPairs = new Set<string>();

  for (const c of concepts) {
    for (const p of c.prerequisites) {
      if (p === c.id) errors.push(`${c.id}: a concept cannot be its own prerequisite`);
      else if (!ids.has(p)) errors.push(`${c.id}: unknown prerequisite "${p}"`);
      else {
        edges.push({ source: p, target: c.id, kind: "prerequisite" });
        const pl = concepts.find((x) => x.id === p)!.level;
        if (pl > c.level) errors.push(`${c.id}: prerequisite "${p}" is level ${pl}, above this concept's level ${c.level}`);
        prereqPairs.add(`${p}|${c.id}`).add(`${c.id}|${p}`);
      }
    }
  }
  for (const c of concepts) {
    for (const l of new Set(c.links)) {
      if (!ids.has(l)) errors.push(`${c.id}: unknown link [[${l}]]`);
      else if (l !== c.id && !prereqPairs.has(`${c.id}|${l}`)) edges.push({ source: c.id, target: l, kind: "mention" });
    }
  }
  for (const cycle of prerequisiteCycles(concepts.filter((c) => ids.has(c.id)))) {
    errors.push(`prerequisite cycle: ${cycle.join(" -> ")}`);
  }
  return { graph: { nodes: concepts, edges }, errors };
}

/** Each cycle once, as a closed path (a -> b -> a). */
export function prerequisiteCycles(concepts: ConceptMeta[]): string[][] {
  const deps = new Map(concepts.map((c) => [c.id, c.prerequisites]));
  const state = new Map<string, "visiting" | "done">();
  const stack: string[] = [];
  const cycles: string[][] = [];

  const visit = (id: string) => {
    state.set(id, "visiting");
    stack.push(id);
    for (const p of deps.get(id) ?? []) {
      if (!deps.has(p) || p === id) continue; // self-prerequisites are reported by buildGraph
      if (state.get(p) === "visiting") cycles.push([...stack.slice(stack.indexOf(p)), p]);
      else if (!state.has(p)) visit(p);
    }
    stack.pop();
    state.set(id, "done");
  };
  for (const id of [...deps.keys()].sort()) if (!state.has(id)) visit(id);
  return cycles;
}

/** Concepts that list `id` as a prerequisite. */
export function dependentsOf(graph: ConceptGraph, id: string): string[] {
  return graph.edges.filter((e) => e.kind === "prerequisite" && e.source === id).map((e) => e.target);
}

/** Concepts whose text links to `id` (excluding prerequisite relations). */
export function backlinksOf(graph: ConceptGraph, id: string): string[] {
  return graph.edges.filter((e) => e.kind === "mention" && e.target === id).map((e) => e.source);
}

/**
 * Concepts in learning order: by level, then every concept after its prerequisites, then by
 * title so the order is stable. Assumes a validated (acyclic) graph.
 */
export function learningOrder(concepts: ConceptMeta[], collator = new Intl.Collator("fr")): ConceptMeta[] {
  const byId = new Map(concepts.map((c) => [c.id, c]));
  const depth = new Map<string, number>();
  const depthOf = (id: string): number => {
    const known = depth.get(id);
    if (known !== undefined) return known;
    const d = Math.max(-1, ...(byId.get(id)?.prerequisites ?? []).filter((p) => byId.has(p)).map(depthOf)) + 1;
    depth.set(id, d);
    return d;
  };
  return [...concepts].sort((a, b) => a.level - b.level || depthOf(a.id) - depthOf(b.id) || collator.compare(a.title, b.title));
}
