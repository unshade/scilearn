import Graph from "graphology";
import { useEffect, useMemo, useRef, useState } from "react";
import Sigma from "sigma";
import { Input } from "@/components/ui/input";
import { extremityArrow } from "sigma/rendering";

export interface GraphNodeData {
  id: string;
  label: string;
  url: string;
  color: string;
  /** Difficulty level (lib/levels), for future roadmap views. */
  level: number;
  size: number;
  x: number;
  y: number;
}

export interface GraphEdgeData {
  source: string;
  target: string;
  kind: "prerequisite" | "mention";
}

interface Props {
  nodes: GraphNodeData[];
  edges: GraphEdgeData[];
  searchLabel: string;
}

/** Whole knowledge graph (positions are computed at build time). Hover shows neighbours,
 *  click opens the concept, ?focus=<id> or the search box centres a concept. */
export default function KnowledgeGraph({ nodes, edges, searchLabel }: Props) {
  const container = useRef<HTMLDivElement>(null);
  const sigmaRef = useRef<Sigma | null>(null);
  const [query, setQuery] = useState("");
  const byLabel = useMemo(() => new Map(nodes.map((n) => [n.label.toLowerCase(), n.id])), [nodes]);

  useEffect(() => {
    if (!container.current) return;
    const graph = new Graph({ type: "directed" });
    for (const n of nodes) graph.addNode(n.id, { ...n });
    for (const e of edges) {
      if (!graph.hasEdge(e.source, e.target)) {
        graph.addEdge(e.source, e.target, {
          kind: e.kind,
          size: e.kind === "prerequisite" ? 2 : 1,
          color: e.kind === "prerequisite" ? "#9ca3af" : "#d4d4d8",
        });
      }
    }
    const labelColor = getComputedStyle(document.documentElement).getPropertyValue("--fg").trim() || "#111";

    const sigma = new Sigma(graph, container.current, {
      primitives: { edges: { extremities: [extremityArrow()] } },
      styles: {
        // Custom styles replace sigma's defaults, so the attribute bindings are explicit.
        nodes: {
          x: { attribute: "x" },
          y: { attribute: "y" },
          size: { whenState: "isHovered", then: { attribute: "size", defaultValue: 10 }, else: { attribute: "size", defaultValue: 8 } },
          color: { attribute: "color", defaultValue: "#888" },
          label: { attribute: "label" },
          depth: { whenState: "isHovered", then: "topNodes", else: "nodes" },
          visibility: { whenState: "isHidden", then: "hidden", else: "visible" },
          labelColor,
          labelVisibility: "visible",
          cursor: "pointer",
          opacity: { when: (_a, state, gs) => gs.hasHighlighted && !state.isHighlighted, then: 0.15, else: 1 },
        },
        edges: {
          size: { attribute: "size", defaultValue: 1 },
          color: { attribute: "color", defaultValue: "#ccc" },
          depth: { whenState: ["isHighlighted", "isHovered"], then: "topEdges", else: "edges" },
          head: { whenData: { kind: "prerequisite" }, then: "arrow", else: "none" },
          opacity: { when: (_a, state, gs) => gs.hasHighlighted && !state.isHighlighted, then: 0.08, else: 1 },
        },
      },
      settings: { itemSizesReference: "screen", labelDensity: 1, stagePadding: 80, gestureTarget: "shared", enableNodeDrag: false },
    });
    sigmaRef.current = sigma;

    const highlight = (node: string | null) => {
      sigma.setNodesState(graph.nodes(), { isHighlighted: false });
      sigma.setEdgesState(graph.edges(), { isHighlighted: false });
      if (node) {
        sigma.setNodesState([node, ...graph.neighbors(node)], { isHighlighted: true });
        sigma.setEdgesState(graph.edges(node), { isHighlighted: true });
      }
    };
    sigma.on("enterNode", ({ node }) => highlight(node));
    sigma.on("leaveNode", () => highlight(null));
    sigma.on("clickNode", ({ node }) => {
      window.location.href = graph.getNodeAttribute(node, "url") as string;
    });

    const focus = new URLSearchParams(window.location.search).get("focus");
    if (focus && graph.hasNode(focus)) {
      highlight(focus);
      centerOn(sigma, focus);
    }
    return () => {
      sigma.kill();
      sigmaRef.current = null;
    };
  }, [nodes, edges]);

  const onSearch = (value: string) => {
    setQuery(value);
    const id = byLabel.get(value.trim().toLowerCase());
    const sigma = sigmaRef.current;
    if (id && sigma) {
      sigma.setNodesState(sigma.getGraph().nodes(), { isHighlighted: false });
      sigma.setNodesState([id, ...sigma.getGraph().neighbors(id)], { isHighlighted: true });
      centerOn(sigma, id);
    }
  };

  return (
    <div className="knowledge-graph">
      <Input
        className="graph-search"
        type="search"
        list="concept-names"
        placeholder={searchLabel}
        aria-label={searchLabel}
        value={query}
        onChange={(e) => onSearch(e.target.value)}
      />
      <datalist id="concept-names">
        {nodes.map((n) => (
          <option key={n.id} value={n.label} />
        ))}
      </datalist>
      <div ref={container} className="graph-canvas" />
    </div>
  );
}

function centerOn(sigma: Sigma, node: string) {
  const pos = sigma.getNodeDisplayData(node);
  if (pos) sigma.getCamera().animate({ x: pos.x, y: pos.y, ratio: 0.6 }, { duration: 500 });
}
