import { useTranslations, type UIKey } from "../../i18n/ui";
import { defaultLocale } from "../../i18n/config";
import { fixed, fmt } from "../../lib/format";

/** Everything a widget needs to speak the page's language: `t` / `f` for UI strings, `num` for numbers, `live` for values that change while you watch,
 *  `decimal` for formulas. Widgets take an optional `lang` prop (default locale otherwise). */
export function useLocale(lang: string = defaultLocale) {
  const t = useTranslations(lang);
  const decimal: "," | "." = new Intl.NumberFormat(lang).format(1.5).includes(",") ? "," : ".";
  const num = (x: number, digits = 2) => fmt(x, lang, digits);
  /** `f("count.total", { n: 7 })`: a UI string with {placeholders}; numbers are formatted. */
  const f = (key: UIKey, vars: Record<string, string | number> = {}) =>
    t(key).replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? (typeof vars[k] === "number" ? num(vars[k] as number, 4) : String(vars[k])) : m));
  /** A value that changes live, as TeX: fixed decimals, and with `signed` an invisible minus sign
   *  when positive, so the readout never changes width while the value moves. */
  const live = (x: number, digits = 2, { signed = false }: { signed?: boolean } = {}) => {
    const s = fixed(x, lang, digits);
    // Double backslash: in a template literal "\\p" would silently become "p".
    return signed && !/^[-\u2212]/.test(s) ? `\\phantom{-}${s}` : s;
  };
  return { lang, t, f, decimal, num, live };
}
