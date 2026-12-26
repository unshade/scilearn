import { expect, hydrated, test } from "./fixtures";

// The course is a draft (postponed, see docs/TODO.md): re-enable when it is published.
test.skip(true, "serie-de-fourier is a draft");

test.beforeEach(async ({ page }) => {
  await page.goto("/fr/concepts/serie-de-fourier/");
  await hydrated(page, ".prose");
});

test("epicycles: one circle per frequency, and the shape can change", async ({ page }) => {
  const w = page.locator(".epicycles");
  await w.scrollIntoViewIfNeeded();
  await expect(w.locator(".readouts")).toContainText("6 cercle(s)");
  await expect(w.locator("ellipse")).toHaveCount(6);
  await w.getByRole("slider", { name: "Nombre de cercles" }).press("ArrowRight");
  await expect(w.locator("ellipse")).toHaveCount(7);
  await expect(w.locator(".readouts")).toContainText(/[-−]/); // circles turn both ways
  const star = w.getByRole("radio", { name: "Étoile" });
  await star.click();
  await expect(star).toHaveAttribute("aria-checked", "true");
  await expect(w.getByRole("radio", { name: "Cœur" })).toHaveAttribute("aria-checked", "false");
  await w.getByRole("button", { name: "Pause" }).click();
  await expect(w.getByRole("button", { name: "Lecture" })).toBeVisible();
});

test("a repeating signal: watched longer, only whole speeds remain", async ({ page }) => {
  const m = page.locator(".winding");
  await m.scrollIntoViewIfNeeded();
  await expect(m.locator(".readouts")).not.toContainText("f(t)");
  const speed = m.getByRole("slider", { name: "Vitesse d'enroulement" });
  for (let i = 0; i < 5; i++) await speed.press("PageUp"); // 1 -> 1,5
  await expect(speed).toHaveAttribute("aria-valuenow", "1.5");
  const distance = () => m.locator(".readout").nth(0).innerText();
  await m.getByRole("slider", { name: "Durée d'observation" }).press("End"); // 8 periods
  await expect.poll(distance).toMatch(/0,0[0-4]/);
});

test("the transform links to the series, and the series requires the transform", async ({ page }) => {
  await expect(page.locator(".properties").getByRole("link", { name: "Transformée de Fourier" })).toBeVisible();
  await page.goto("/fr/concepts/transformee-de-fourier/");
  await page.locator(".prose a.wikilink", { hasText: "série de Fourier" }).click();
  await expect(page).toHaveURL(/serie-de-fourier\/$/);
});
