import { expect, hydrated, test } from "./fixtures";

test("derivative explorer: shrinking h moves the secant slope towards f'(a)", async ({ page }) => {
  await page.goto("/fr/concepts/derivee/");
  const widget = page.locator(".widget").first();
  await hydrated(page, ".prose");
  const secant = widget.locator(".readouts .secant");
  await expect(secant).toContainText("3,5"); // f(x) = x², a = 1, h = 1.5

  await widget.getByRole("slider").fill("0.01");

  await expect(secant).toContainText("2,01");
  await expect(widget.locator(".readouts .tangent")).toContainText("2");
});

test("tangent challenge: dragging the point to x = 1 solves it", async ({ page }) => {
  await page.goto("/fr/concepts/derivee/");
  await hydrated(page, ".prose");
  const widget = page.locator(".widget.exercise");
  await widget.scrollIntoViewIfNeeded();
  const svg = widget.locator("svg").first();
  const box = (await svg.boundingBox())!;
  // viewBox x ∈ [-3, 3], y ∈ [-1, 6] plus Mafs' default 0.5 padding, stretched to the box.
  const toScreen = (x: number, y: number) => ({ x: box.x + ((x + 3.5) / 7) * box.width, y: box.y + ((6.5 - y) / 8) * box.height });

  await widget.getByRole("button", { name: "Vérifier" }).click();
  await expect(widget.locator(".feedback")).toHaveText("Pas tout à fait, réessayez.");

  const handle = (await widget.locator(".mafs-movable-point-hitbox").boundingBox())!;
  const to = toScreen(1, 1);
  await page.mouse.move(handle.x + handle.width / 2, handle.y + handle.height / 2);
  await page.mouse.down();
  await page.mouse.move(to.x, to.y, { steps: 12 });
  await page.mouse.up();
  await widget.getByRole("button", { name: "Vérifier" }).click();

  await expect(widget.locator(".feedback")).toHaveText("Bonne réponse !");
});

test("projectile 3D: renders a WebGL canvas and the target challenge can be hit", async ({ page }) => {
  await page.goto("/fr/concepts/mouvement-projectile/");
  const challenge = page.locator(".widget").nth(1);
  await hydrated(page, ".prose");
  await challenge.scrollIntoViewIfNeeded();
  await expect(challenge.locator("canvas")).toBeVisible();
  // R3F sizes the canvas to its container (an unsized canvas is 300×150).
  await expect.poll(() => challenge.locator("canvas").evaluate((c: HTMLCanvasElement) => c.height)).toBeGreaterThan(150);

  // v0 = 15 m/s, target 20 m: θ = 30° gives R = 225 · sin 60° / 9.81 ≈ 19.9 m.
  await challenge.getByRole("slider").fill("30");
  await expect(challenge.locator(".readouts")).toContainText("19,9");
  await challenge.getByRole("button", { name: "Lancer" }).click();

  await expect(challenge.locator(".feedback")).toHaveText("Cible atteinte !", { timeout: 10_000 });
});
