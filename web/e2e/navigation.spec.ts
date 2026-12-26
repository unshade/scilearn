import { expect, isMobile, test } from "./fixtures";

const concepts = ["Fonction", "Limite", "Dérivée", "Vecteur", "Vitesse", "Accélération", "Mouvement d'un projectile"];

test("root redirects to the default locale", async ({ page }) => {
  await page.goto("/");

  await expect(page).toHaveURL(/\/fr\/$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "fr");
});

test("the explorer lists every concept, grouped by domain", async ({ page }) => {
  await page.goto("/fr/");
  if (isMobile(page)) await page.getByRole("button", { name: "Menu" }).click();
  const explorer = page.locator("#explorer");

  await expect(explorer.locator("summary")).toHaveText([/Mathématiques/, /Physique/]);
  for (const title of concepts) await expect(explorer.getByRole("link", { name: title, exact: true })).toBeVisible();
});

test("explorer and ribbon navigate and mark the current page", async ({ page }) => {
  await page.goto("/fr/");
  if (isMobile(page)) await page.getByRole("button", { name: "Menu" }).click();

  await page.locator("#explorer").getByRole("link", { name: "Dérivée" }).click();

  await expect(page).toHaveURL(/\/fr\/concepts\/derivee\/$/);
  await expect(page.locator("#explorer a[aria-current=page]")).toHaveText("Dérivée");
  if (isMobile(page)) await page.getByRole("button", { name: "Menu" }).click();
  await page.getByRole("link", { name: "Graphe", exact: true }).first().click();
  await expect(page).toHaveURL(/\/fr\/graph\/$/);
  await expect(page.locator(".ribbon a[aria-current=page]")).toHaveAttribute("href", "/fr/graph/");
});

test("mobile: the menu button toggles the explorer", async ({ page }) => {
  test.skip(!isMobile(page), "mobile only");
  await page.goto("/fr/");
  const explorer = page.locator("#explorer");
  const link = explorer.getByRole("link", { name: "Vitesse" });

  await expect(link).not.toBeInViewport();
  await page.getByRole("button", { name: "Menu" }).click();
  await expect(link).toBeInViewport();

  const vw = page.viewportSize()!.width;
  await page.mouse.click(vw - 20, 400); // outside the drawer

  await expect(link).not.toBeInViewport();
});

test.describe("404", () => {
  test.use({ allowedErrors: [/status of 404/] });

  test("unknown pages get the 404 page", async ({ page }) => {
    const res = await page.goto("/fr/nope/");

    expect(res?.status()).toBe(404);
    await expect(page.getByRole("heading", { name: "Page introuvable" })).toBeVisible();
  });
});
