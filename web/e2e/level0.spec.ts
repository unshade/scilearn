import type { Locator, Page } from "@playwright/test";
import { expect, hydrated, test } from "./fixtures";

async function widget(page: Page, slug: string, index = 0) {
  await page.goto(`/fr/concepts/${slug}/`);
  await hydrated(page, ".prose");
  const w = page.locator(".widget").nth(index);
  await w.scrollIntoViewIfNeeded();
  return w;
}
const next = (w: Locator) => w.getByRole("button", { name: "Étape suivante" });

test("addition: groups merge, are counted, then swapped", async ({ page }) => {
  const w = await widget(page, "addition");
  await expect(w.getByTestId("equation")).toContainText("3+4=?");
  for (let i = 0; i < 2; i++) await next(w).click();
  await expect(w.getByTestId("equation")).toContainText("3+4=7");
  await expect(w.locator("[data-token] text")).toHaveCount(7);
  await next(w).click();
  await expect(w.getByTestId("equation")).toContainText("4+3=7");
});

test("addition: a new object pops into its own group, the other group is untouched", async ({ page }) => {
  const w = await widget(page, "addition");
  const orange = await w.locator('[data-token^="b"]').evaluateAll((els) => els.map((e) => [e.getAttribute("data-token"), e.getAttribute("style")]));

  await w.getByRole("slider", { name: "Premier groupe" }).press("ArrowRight");

  await expect(w.locator('[data-token^="a"]')).toHaveCount(4);
  await expect(w.locator('[data-token="a3"]')).toHaveClass(/role-a/);
  const after = await w.locator('[data-token^="b"]').evaluateAll((els) => els.map((e) => [e.getAttribute("data-token"), e.getAttribute("style")]));
  expect(after).toEqual(orange); // same orange tokens, same places
  await expect(w.locator(".token.role-b")).toHaveCount(4);
});

test("concept pages show their level", async ({ page }) => {
  await page.goto("/fr/concepts/addition/");
  await expect(page.locator(".properties .level-badge")).toHaveText("Niveau 0");
  await page.goto("/fr/concepts/transformee-de-fourier/");
  await expect(page.locator(".properties .level-badge")).toHaveText("Niveau 5");
});

test("static pictures in questions render without hydration", async ({ page }) => {
  await page.goto("/fr/concepts/addition/");
  await expect(page.locator("[data-numeric]").first().locator(".dots-picture [data-token]")).toHaveCount(8);
});
