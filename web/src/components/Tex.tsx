import katex from "katex";
import { useMemo } from "react";

/** Live LaTeX inside widgets (static math in prose is rendered at build time by rehype-katex). */
export default function Tex({ children, block = false }: { children: string; block?: boolean }) {
  const html = useMemo(
    // "3,5": a bare comma in math mode is punctuation (adds a space); {,} keeps a decimal comma.
    () => katex.renderToString(children.replace(/(\d),(\d)/g, "$1{,}$2"), { throwOnError: false, displayMode: block }),
    [children, block],
  );
  return <span className={block ? "tex-block" : "tex"} dangerouslySetInnerHTML={{ __html: html }} />;
}
