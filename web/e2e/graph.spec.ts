import { expect, isMobile, test } from "./fixtures";

test("the graph fills the workspace next to the sidebar", async ({ page }) => {
  await page.goto("/fr/graph/");
  const canvas = page.locator(".graph-canvas");
  await expect(canvas.locator("canvas").first()).toBeVisible();

  const box = (await canvas.boundingBox())!;
  const viewport = page.viewportSize()!;
  const sidebar = isMobile(page) ? 0 : 44 + 260;
  expect(box.x).toBeCloseTo(sidebar, -1);
  expect(box.x + box.width).toBeCloseTo(viewport.width, -1);
  expect(box.height).toBeGreaterThan(viewport.height * 0.85);
  await expect(page.getByRole("heading", { name: "Graphe des connaissances" })).toBeVisible();
});

test("search suggests every concept", async ({ page }) => {
  await page.goto("/fr/graph/");

  await expect(page.locator("#concept-names option")).toHaveCount(7);
  const search = page.getByRole("combobox", { name: "Rechercher un concept…" });
  await search.fill("Dérivée");
  await expect(search).toHaveValue("Dérivée");
});

test("graph.json exposes every concept and the prerequisite edges", async ({ request }) => {
  const res = await request.get("/fr/graph.json");
  expect(res.ok()).toBe(true);
  const graph = await res.json();

  expect(graph.nodes).toHaveLength(7);
  expect(graph.edges).toContainEqual({ source: "derivee", target: "vitesse", kind: "prerequisite" });
  // Links along an existing prerequisite are merged into it (mentions: see graph.test.ts).
  for (const e of graph.edges) expect(["prerequisite", "mention"]).toContain(e.kind);
});
