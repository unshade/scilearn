import { expect, test } from "./fixtures";

test.describe("concept page", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/fr/concepts/derivee/");
  });

  test("shows title, properties and prerequisites as links", async ({ page }) => {
    await expect(page.getByRole("heading", { level: 1, name: "Dérivée" })).toBeVisible();
    const props = page.locator(".properties");
    await expect(props).toContainText("Mathématiques");
    await expect(props.getByRole("link")).toHaveText(["Fonction", "Limite"]);
  });

  test("renders math at build time, inline and display", async ({ page }) => {
    await expect(page.locator(".prose .katex").first()).toBeVisible();
    await expect(page.locator(".callout-definition .katex-display")).toHaveCount(1);
    await expect(page.locator(".katex-error")).toHaveCount(0);
  });

  test("renders Obsidian callouts with localized labels; proofs fold", async ({ page }) => {
    await expect(page.locator(".callout-definition .callout-label")).toHaveText("Définition");
    await expect(page.locator(".callout-theorem .callout-label")).toHaveText("Théorème");
    const proof = page.locator("details.callout-proof");
    await expect(proof).not.toHaveAttribute("open");
    await proof.locator("summary").click();
    await expect(proof.locator(".katex-display")).toBeVisible();
  });

  test("wikilinks lead to the linked concept", async ({ page }) => {
    await page.locator(".prose a.wikilink", { hasText: "Vitesse" }).click();

    await expect(page).toHaveURL(/\/fr\/concepts\/vitesse\/$/);
  });

  test("footer lists dependents and links to the graph", async ({ page }) => {
    const footer = page.locator(".note-footer");
    await expect(footer.getByRole("link", { name: "Vitesse" })).toBeVisible();

    await footer.getByRole("link", { name: /Voir dans le graphe/ }).click();
    await expect(page).toHaveURL(/\/fr\/graph\/\?focus=derivee$/);
  });
});
