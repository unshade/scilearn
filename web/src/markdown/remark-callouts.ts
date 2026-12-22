import type { Blockquote, Paragraph, PhrasingContent, Root } from "mdast";
import type { Plugin } from "unified";
import { visit } from "unist-util-visit";
import { localeFromPath } from "./concept-index";

export interface CalloutOptions {
  /** lang -> callout type -> label (e.g. fr.theorem = "Théorème"). */
  labels: Record<string, Record<string, string>>;
  defaultLang: string;
}

const marker = /^\[!([a-zA-Z-]+)\]([+-]?)[ \t]*/;

/**
 * Obsidian callouts: `> [!theorem] Title` (foldable with `[!proof]-` / `[!proof]+`).
 * Renders <aside class="callout callout-<type>"> (or <details> when foldable) so the same file
 * reads well in Obsidian and on the site.
 */
export const remarkCallouts: Plugin<[CalloutOptions], Root> = ({ labels, defaultLang }) => {
  return (tree, file) => {
    const lang = localeFromPath(file.path) ?? defaultLang;
    visit(tree, "blockquote", (node: Blockquote) => {
      const para = node.children[0];
      if (para?.type !== "paragraph") return;
      const first = para.children[0];
      if (first?.type !== "text") return;
      const m = marker.exec(first.value);
      if (!m) return;

      const type = m[1].toLowerCase();
      const fold = m[2];
      first.value = first.value.slice(m[0].length);

      // The title is everything on the marker line; the rest of the paragraph is body.
      const title: PhrasingContent[] = [];
      const rest: PhrasingContent[] = [];
      let inTitle = true;
      for (const child of para.children) {
        if (!inTitle) rest.push(child);
        else if (child.type === "break") inTitle = false;
        else if (child.type === "text" && child.value.includes("\n")) {
          const nl = child.value.indexOf("\n");
          if (nl > 0) title.push({ type: "text", value: child.value.slice(0, nl) });
          if (nl < child.value.length - 1) rest.push({ type: "text", value: child.value.slice(nl + 1) });
          inTitle = false;
        } else if (!(child.type === "text" && child.value === "")) title.push(child);
      }

      const label = labels[lang]?.[type] ?? labels[defaultLang]?.[type] ?? type.charAt(0).toUpperCase() + type.slice(1);
      const heading = {
        type: "paragraph",
        data: { hName: fold ? "summary" : "div", hProperties: { className: ["callout-title"] } },
        children: [
          { type: "strong", data: { hProperties: { className: ["callout-label"] } }, children: [{ type: "text", value: label }] },
          ...(title.length ? [{ type: "emphasis", data: { hName: "span", hProperties: { className: ["callout-name"] } }, children: title }] : []),
        ],
      } as unknown as Paragraph;

      const body = rest.length ? [{ ...para, children: rest } as Paragraph] : [];
      node.children = [heading, ...body, ...node.children.slice(1)];
      node.data = {
        hName: fold ? "details" : "aside",
        hProperties: {
          className: ["callout", `callout-${type}`],
          "data-callout": type,
          ...(fold === "+" ? { open: true } : {}),
        },
      };
    });
  };
};
