import { expect, test } from "./fixtures";

test("quiz: a wrong answer can be retried, the right one reveals the explanation", async ({ page }) => {
  await page.goto("/fr/concepts/addition/");
  const quiz = page.locator("[data-quiz]").first();
  const explanation = quiz.locator("[data-explanation]");
  const retry = quiz.getByRole("button", { name: "Recommencer" });
  await expect(explanation).toBeHidden();
  await expect(retry).toBeHidden();

  // Choices: a + b = b + a (correct), a + b = a, a + 1 = a. KaTeX names include TeX: use order.
  const choices = quiz.locator("[data-choice]");
  await choices.nth(1).click();
  await expect(quiz.locator("[data-feedback]")).toHaveText("Pas tout à fait, réessayez.");
  await expect(explanation).toBeHidden();

  await choices.nth(0).click();
  await expect(quiz.locator("[data-feedback]")).toHaveText("Bonne réponse !");
  await expect(explanation).toBeVisible();
  await expect(choices.first()).toBeDisabled();

  await retry.click();
  await expect(explanation).toBeHidden();
  await expect(retry).toBeHidden();
  await expect(choices.first()).toBeEnabled();
});

test("numeric answer rejects garbage and checks the value", async ({ page }) => {
  await page.goto("/fr/concepts/addition/");
  const form = page.locator("[data-numeric]").first(); // 5 + 3
  const input = form.getByRole("textbox");
  const feedback = form.locator("[data-feedback]");

  await input.fill("abc");
  await form.getByRole("button", { name: "Vérifier" }).click();
  await expect(feedback).toContainText("Entrez un nombre");

  await input.fill("7");
  await input.press("Enter");
  await expect(feedback).toHaveText("Pas tout à fait, réessayez.");
  await expect(input).toHaveAttribute("aria-invalid", "true");

  await input.fill("8");
  await input.press("Enter");
  await expect(feedback).toHaveText("Bonne réponse !");
  await expect(form.locator("[data-explanation]")).toBeVisible();
});

test("numeric answer accepts a French decimal comma within the tolerance", async ({ page }) => {
  await page.goto("/fr/concepts/transformee-de-fourier/");
  const form = page.locator("[data-numeric]", { hasText: "plus petite fréquence" }); // 2 ± 0.15
  await form.getByRole("textbox").fill("2,1");
  await form.getByRole("textbox").press("Enter");
  await expect(form.locator("[data-feedback]")).toHaveText("Bonne réponse !");
});
