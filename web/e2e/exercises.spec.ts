import { expect, test } from "./fixtures";

test("quiz: a wrong answer can be retried, the right one reveals the explanation", async ({ page }) => {
  await page.goto("/fr/concepts/derivee/");
  const quiz = page.locator("[data-quiz]").first();
  const explanation = quiz.locator("[data-explanation]");
  const retry = quiz.getByRole("button", { name: "Recommencer" });
  await expect(explanation).toBeHidden();
  await expect(retry).toBeHidden();

  // Choices: 3, 6 (correct), 9. KaTeX's accessible names include the TeX source, so use order.
  const choices = quiz.locator("[data-choice]");
  await choices.nth(0).click();
  await expect(quiz.locator("[data-feedback]")).toHaveText("Pas tout à fait, réessayez.");
  await expect(explanation).toBeHidden();

  await choices.nth(1).click();
  await expect(quiz.locator("[data-feedback]")).toHaveText("Bonne réponse !");
  await expect(explanation).toBeVisible();
  await expect(quiz.locator("[data-choice]").first()).toBeDisabled();

  await retry.click();
  await expect(explanation).toBeHidden();
  await expect(retry).toBeHidden();
  await expect(quiz.locator("[data-choice]").first()).toBeEnabled();
});

test("numeric answer accepts a French decimal comma and rejects garbage", async ({ page }) => {
  await page.goto("/fr/concepts/mouvement-projectile/");
  const form = page.locator("[data-numeric]").first();
  const input = form.getByRole("textbox");
  const feedback = form.locator("[data-feedback]");

  await input.fill("abc");
  await form.getByRole("button", { name: "Vérifier" }).click();
  await expect(feedback).toContainText("Entrez un nombre");

  await input.fill("39");
  await input.press("Enter");
  await expect(feedback).toHaveText("Pas tout à fait, réessayez.");
  await expect(input).toHaveAttribute("aria-invalid", "true");

  await input.fill("40,8");
  await input.press("Enter");
  await expect(feedback).toHaveText("Bonne réponse !");
  await expect(form.locator("[data-explanation]")).toBeVisible();
});
