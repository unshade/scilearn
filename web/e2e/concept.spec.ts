import { expect, test } from "./fixtures";

test.describe("concept page", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/fr/concepts/transformee-de-fourier/");
  });

  test("shows title and properties", async ({ page }) => {
    await expect(page.getByRole("heading", { level: 1, name: "Transformée de Fourier" })).toBeVisible();
    const props = page.locator(".properties");
    await expect(props).toContainText("Mathématiques");
    await expect(props.locator(".level-badge")).toHaveText("Niveau 5");
  });

  test("renders math at build time, inline and display", async ({ page }) => {
    await expect(page.locator(".prose .katex").first()).toBeVisible();
    await expect(page.locator(".callout-definition .katex-display")).toHaveCount(1);
    await expect(page.locator(".katex-error")).toHaveCount(0);
  });

  test("renders Obsidian callouts with localized labels; proofs fold", async ({ page }) => {
    await expect(page.locator(".callout-definition .callout-label")).toHaveText("Définition");
    await expect(page.locator(".callout-theorem .callout-label").first()).toHaveText("Théorème");
    const proof = page.locator("details.callout-proof").first();
    await expect(proof).not.toHaveAttribute("open");
    await proof.locator("summary").click();
    await expect(proof.locator(".katex-display").first()).toBeVisible();
  });

  test("footer links to the graph", async ({ page }) => {
    await page.locator(".note-footer").getByRole("link", { name: /Voir dans le graphe/ }).click();
    await expect(page).toHaveURL(/\/fr\/graph\/\?focus=transformee-de-fourier$/);
  });
});
