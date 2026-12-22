// Locales of the site. Adding a language = add it here, add its dictionary in ui.ts and
// translate concepts under src/content/concepts/<lang>/ (same file name = same concept).
export const locales = ["fr"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "fr";

export function isLocale(value: string | undefined): value is Locale {
  return (locales as readonly string[]).includes(value ?? "");
}
