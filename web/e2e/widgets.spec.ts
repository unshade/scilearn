import { expect, hydrated, test } from "./fixtures";

test("derivative explorer: shrinking h moves the secant slope towards f'(a)", async ({ page }) => {
  await page.goto("/fr/concepts/derivee/");
  const widget = page.locator(".widget").first();
  await hydrated(page, ".prose");
  const secant = widget.locator(".readouts .secant");
  await expect(secant).toContainText("3,5"); // f(x) = x², a = 1, h = 1.5

  await widget.getByRole("slider", { name: "h" }).press("Home"); // minimum: h = 0,01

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
  const angle = challenge.getByRole("slider", { name: "Angle" });
  for (let i = 0; i < 15; i++) await angle.press("ArrowLeft"); // 45° -> 30°
  await expect(angle).toHaveAttribute("aria-valuenow", "30");
  await expect(challenge.locator(".readouts")).toContainText("19,9");
  await challenge.getByRole("button", { name: "Lancer" }).click();

  await expect(challenge.locator(".feedback")).toHaveText("Cible atteinte !", { timeout: 10_000 });
});

test("function machine: x enters f, 3 replaces x, the formula is evaluated step by step", async ({ page }) => {
  await page.goto("/fr/concepts/fonction/");
  await hydrated(page, ".prose");
  const machine = page.locator(".machine");
  const caption = machine.locator(".machine-caption");
  const next = machine.getByRole("button", { name: "Étape suivante" });
  await expect(caption).toContainText("Une fonction est une machine");
  await expect(machine.locator(".machine-input")).toHaveClass(/at-left/);

  await next.click();
  await expect(machine.locator(".machine-input")).toHaveClass(/at-inside/);
  // Inside the box: the chip is centred and does not overlap the machine's name.
  await page.waitForTimeout(1000);
  const [chip, box, label] = await Promise.all(
    [".machine-input", ".machine-box", ".machine-box > .tex"].map(async (sel) => (await machine.locator(sel).boundingBox())!),
  );
  expect(Math.abs(chip.x + chip.width / 2 - (box.x + box.width / 2))).toBeLessThan(1.5);
  expect(Math.abs(chip.y + chip.height / 2 - (box.y + box.height / 2))).toBeLessThan(1.5);
  expect(label.y + label.height).toBeLessThanOrEqual(chip.y);
  await expect(machine.locator(".morph-tex .hl").first()).toBeVisible();

  await next.click();
  await expect(caption).toContainText("Prenons x = 3");
  await expect(machine.locator(".morph-tex .sub")).toHaveCount(3); // f(3) and both x
  for (const expected of ["puissances", "multiplications", "additions"]) {
    await next.click();
    await expect(caption).toContainText(expected);
  }
  await next.click();
  await expect(caption).toContainText("f(3) = 15");
  await expect(machine.getByTestId("machine-output")).toHaveText("15");
  await expect(next).toBeDisabled();
});

test("function machine: another value, and autoplay to the result", async ({ page }) => {
  await page.goto("/fr/concepts/fonction/");
  await hydrated(page, ".prose");
  const machine = page.locator(".machine");

  await machine.getByRole("textbox").fill("-2");
  await machine.getByRole("button", { name: "Lecture" }).click();

  await expect(machine.getByTestId("machine-output")).toHaveText("0", { timeout: 15_000 }); // 4 - 4
  await expect(machine.locator(".machine-caption")).toContainText("f(-2) = 0");
});
