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

  // The options are rendered once the graph island hydrates (slow under a full parallel run).
  await expect(page.locator("#concept-names option")).toHaveCount(2, { timeout: 15_000 });
  const search = page.getByRole("combobox", { name: "Rechercher un concept…" });
  await search.fill("Addition");
  await expect(search).toHaveValue("Addition");
});

test("graph.json exposes every concept with its level", async ({ request }) => {
  const res = await request.get("/fr/graph.json");
  expect(res.ok()).toBe(true);
  const graph = await res.json();

  expect(graph.nodes.map((n: { id: string }) => n.id).sort()).toEqual(["addition", "transformee-de-fourier"]);
  expect(graph.nodes.find((n: { id: string }) => n.id === "addition").level).toBe(0);
  // Edge building is unit-tested in graph.test.ts; here every edge must have a known kind.
  for (const e of graph.edges) expect(["prerequisite", "mention"]).toContain(e.kind);
});

test.describe("drafts", () => {
  test.use({ allowedErrors: [/status of 404/] });
  test("a draft concept is not published", async ({ page }) => {
    const res = await page.goto("/fr/concepts/serie-de-fourier/");
    expect(res?.status()).toBe(404);
  });
});
