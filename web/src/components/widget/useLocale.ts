import { useTranslations } from "../../i18n/ui";
import { defaultLocale } from "../../i18n/config";
import { fmt } from "../../lib/format";

/** Everything a widget needs to speak the page's language: `t` for UI strings, `num` for numbers,
 *  `decimal` for formulas. Widgets take an optional `lang` prop (default locale otherwise). */
export function useLocale(lang: string = defaultLocale) {
  const t = useTranslations(lang);
  const decimal: "," | "." = new Intl.NumberFormat(lang).format(1.5).includes(",") ? "," : ".";
  return { lang, t, decimal, num: (x: number, digits = 2) => fmt(x, lang, digits) };
}
