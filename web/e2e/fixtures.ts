import { expect, test as base, type Page } from "@playwright/test";

/** Fails the test on any uncaught page error or console.error (hydration errors included),
 *  except messages matching `allowedErrors` (set with `test.use`). */
export const test = base.extend<{ allowedErrors: RegExp[]; page: Page }>({
  allowedErrors: [[], { option: true }],
  page: async ({ page, allowedErrors }, use) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    await use(page);
    expect(errors.filter((e) => !allowedErrors.some((re) => re.test(e))), "browser errors").toEqual([]);
  },
});

export { expect };

/** Scrolls to every island inside `scope` (client:visible hydrates on sight) and waits until
 *  all have hydrated (Astro removes the `ssr` attribute). */
export async function hydrated(page: Page, scope = "body") {
  const islands = page.locator(`${scope} astro-island`);
  const n = await islands.count();
  for (let i = 0; i < n; i++) {
    await islands.nth(i).locator(":scope > *").first().scrollIntoViewIfNeeded();
    await expect(islands.nth(i)).not.toHaveAttribute("ssr", { timeout: 15_000 });
  }
}

export const isMobile = (page: Page) => (page.viewportSize()?.width ?? 1000) < 860;
