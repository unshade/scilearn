import { expect, hydrated, test } from "./fixtures";

test.beforeEach(async ({ page }) => {
  await page.goto("/fr/concepts/transformee-de-fourier/");
  await hydrated(page, ".prose");
});

test("mixer: the formula and the spectrum follow the sliders", async ({ page }) => {
  const w = page.locator(".fourier-mixer");
  await w.scrollIntoViewIfNeeded();
  await expect(w.locator(".readouts")).not.toContainText("5t");
  await w.getByRole("slider", { name: "Amplitude" }).nth(2).press("End");
  await expect(w.locator(".readouts")).toContainText("5t");
});

test("winding machine: the centre leaves the origin at the signal's frequency", async ({ page }) => {
  const w = page.locator(".winding").first();
  await w.scrollIntoViewIfNeeded();
  await expect(w.locator(".step-caption")).toContainText("reste près de 0");
  const speed = w.getByRole("slider", { name: "Vitesse d'enroulement" });
  for (let i = 0; i < 20; i++) await speed.press("PageUp"); // 1 -> 3 turns per second (10 steps each)
  await expect(speed).toHaveAttribute("aria-valuenow", "3");
  await expect(w.locator(".step-caption")).toContainText("contient la fréquence 3");
  await expect(w.locator(".readouts")).toContainText("0,5");
});

test("winding machine: sweeping moves the speed by itself", async ({ page }) => {
  const w = page.locator(".winding").first();
  await w.scrollIntoViewIfNeeded();
  const speed = w.getByRole("slider", { name: "Vitesse d'enroulement" });
  await w.getByRole("button", { name: "Balayer" }).click();
  await expect.poll(async () => Number(await speed.getAttribute("aria-valuenow")), { timeout: 5000 }).toBeGreaterThan(1.5);
  await w.getByRole("button", { name: "Arrêter" }).click();
});

test("hidden-frequency exercise: no formula, the answers are checked", async ({ page }) => {
  await expect(page.locator(".winding").last().locator(".readouts")).not.toContainText("f(t)");
  const q = page.locator("[data-numeric]", { hasText: "plus petite fréquence" });
  await q.getByRole("textbox").fill("2");
  await q.getByRole("button", { name: "Vérifier" }).click();
  await expect(q.locator(".feedback")).toHaveText("Bonne réponse !");
});

test("winding explainer: needle, then length from the signal, then trace, then centre", async ({ page }) => {
  const w = page.locator(".winding-explainer");
  await w.scrollIntoViewIfNeeded();
  const next = w.getByRole("button", { name: "Étape suivante" });
  await expect(w.locator(".step-caption")).toContainText("hauteur du trait bleu");
  await expect(w.locator(".term-list > div")).toHaveCount(2);
  await next.click();
  await expect(w.locator(".term-list")).toContainText("sens des aiguilles d'une montre");
  await expect(w.locator(".term-list")).not.toContainText("$");
  await expect(w.locator(".step-caption")).toContainText("1 tour(s) par seconde");
  await next.click();
  await next.click();
  await expect(w.locator(".step-caption")).toContainText("enroulé");
  await next.click();
  await expect(w.locator(".step-caption")).toContainText("centre du dessin");
  await expect(w.locator(".term-list")).toContainText("la moyenne");
  await expect(w.locator(".readouts")).toContainText("t=2");
});

test("winding explainer: live readouts keep their place and size while time runs", async ({ page }) => {
  const w = page.locator(".winding-explainer");
  await w.scrollIntoViewIfNeeded();
  const next = w.getByRole("button", { name: "Étape suivante" });
  await next.click();
  await next.click();
  const boxes = async () => w.locator(".readout").evaluateAll((els) => els.map((e) => { const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.width)]; }));
  await expect(w.locator(".readouts")).not.toContainText("phantom");
  const first = await boxes();
  for (let i = 0; i < 8; i++) {
    await page.waitForTimeout(250);
    expect(await boxes()).toEqual(first);
  }
});

test("peak width exercise: 2/T", async ({ page }) => {
  const q = page.locator("[data-numeric]", { hasText: "largeur de la bosse" });
  await q.getByRole("textbox").fill("0,5");
  await q.getByRole("button", { name: "Vérifier" }).click();
  await expect(q.locator(".feedback")).toHaveText("Bonne réponse !");
});

test("leakage: a longer observation narrows the peak, off-peak the centre is not zero", async ({ page }) => {
  const m = page.locator(".winding").nth(1);
  await m.scrollIntoViewIfNeeded();
  await expect(m.locator(".step-caption")).toContainText("sans être sur un pic"); // 2,9 for 2 s
  await expect(m.locator(".readouts")).toContainText("0,46");
  const T = m.getByRole("slider", { name: "Durée d'observation" });
  await T.press("End"); // 8 s
  await expect(m.locator(".readouts")).toContainText("0,11");
  await expect(m.locator(".readouts")).toContainText("0,25"); // 2/T
});
