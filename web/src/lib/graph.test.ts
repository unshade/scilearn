import { describe, expect, it } from "vitest";
import { backlinksOf, buildGraph, dependentsOf, learningOrder, prerequisiteCycles, type ConceptMeta } from "./graph";
import { layoutGraph } from "./layout";

const c = (id: string, prerequisites: string[] = [], links: string[] = [], level = 0): ConceptMeta => ({
  id, title: id.toUpperCase(), summary: "", domain: "math", level, prerequisites, links,
});

describe("buildGraph", () => {
  it("creates prerequisite and mention edges without duplicating prerequisite pairs", () => {
    const { graph, errors } = buildGraph([c("a"), c("b", ["a"], ["a", "c"]), c("c")]);

    expect(errors).toEqual([]);
    expect(graph.edges).toEqual([
      { source: "a", target: "b", kind: "prerequisite" },
      { source: "b", target: "c", kind: "mention" },
    ]);
  });
  it("reports unknown prerequisites, unknown links and self prerequisites", () => {
    const { errors } = buildGraph([c("a", ["a", "zz"], ["yy"])]);

    expect(errors).toEqual([
      "a: a concept cannot be its own prerequisite",
      'a: unknown prerequisite "zz"',
      "a: unknown link [[yy]]",
    ]);
  });
  it("reports prerequisite cycles", () => {
    const { errors } = buildGraph([c("a", ["c"]), c("b", ["a"]), c("c", ["b"])]);

    expect(errors).toEqual(["prerequisite cycle: a -> c -> b -> a"]);
  });
});

describe("levels", () => {
  it("a prerequisite cannot be harder than the concept", () => {
    const { errors } = buildGraph([c("hard", [], [], 3), c("easy", ["hard"], [], 1)]);

    expect(errors).toEqual(['easy: prerequisite "hard" is level 3, above this concept\'s level 1']);
  });
  it("learning order puts lower levels first", () => {
    const order = learningOrder([c("z", [], [], 0), c("a", [], [], 2), c("m", [], [], 0)]).map((x) => x.id);

    expect(order).toEqual(["m", "z", "a"]);
  });
});

describe("graph queries", () => {
  const { graph } = buildGraph([c("a"), c("b", ["a"]), c("c", [], ["a"])]);

  it("dependents are concepts that need this one", () => {
    expect(dependentsOf(graph, "a")).toEqual(["b"]);
  });
  it("backlinks are concepts that mention this one", () => {
    expect(backlinksOf(graph, "a")).toEqual(["c"]);
  });
  it("no cycles in a DAG", () => {
    expect(prerequisiteCycles(graph.nodes)).toEqual([]);
  });
});

describe("learningOrder", () => {
  it("puts prerequisites first, then sorts by title", () => {
    const order = learningOrder([c("d", ["b"]), c("b", ["a"]), c("c"), c("a")]).map((x) => x.id);

    expect(order).toEqual(["a", "c", "b", "d"]);
  });
});

describe("layoutGraph", () => {
  it("is deterministic and gives every node finite coordinates", () => {
    const { graph } = buildGraph([c("a"), c("b", ["a"]), c("c", ["b"], ["a"])]);

    const first = layoutGraph(graph);
    const second = layoutGraph(graph);

    expect(first).toEqual(second);
    expect(first).toHaveLength(3);
    for (const p of first) expect(Number.isFinite(p.x) && Number.isFinite(p.y)).toBe(true);
  });
});
