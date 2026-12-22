// Graph layout computed at build time (Node), so phones get positions and no layout code.
import Graph from "graphology";
import forceAtlas2 from "graphology-layout-forceatlas2";
import type { ConceptGraph } from "./graph";

export interface Positioned {
  id: string;
  x: number;
  y: number;
}

export function layoutGraph(graph: ConceptGraph, iterations = 400): Positioned[] {
  const g = new Graph({ type: "directed", multi: false });
  const sorted = [...graph.nodes].sort((a, b) => a.id.localeCompare(b.id));
  // Deterministic start: nodes on a circle in id order (same input -> same picture).
  sorted.forEach((n, i) => {
    const angle = (2 * Math.PI * i) / Math.max(1, sorted.length);
    g.addNode(n.id, { x: Math.cos(angle) * 10, y: Math.sin(angle) * 10 });
  });
  for (const e of graph.edges) {
    if (!g.hasEdge(e.source, e.target)) g.addEdge(e.source, e.target, { weight: e.kind === "prerequisite" ? 2 : 1 });
  }
  if (g.order > 1) {
    forceAtlas2.assign(g, {
      iterations,
      getEdgeWeight: "weight",
      settings: { ...forceAtlas2.inferSettings(g), gravity: 1, scalingRatio: 10, barnesHutOptimize: false },
    });
  }
  return g.mapNodes((id, a) => ({ id, x: a.x as number, y: a.y as number }));
}
