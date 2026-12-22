import type { Link, PhrasingContent, Root, Text } from "mdast";
import type { Plugin } from "unified";
import { SKIP, visit } from "unist-util-visit";
import { localeFromPath, type ConceptIndex } from "./concept-index";
import { conceptUrl, parseWikilinks } from "./wikilink";

export interface WikilinkOptions {
  /** Returns the current index; called again once when an id is unknown (dev: new files). */
  getIndex: (refresh: boolean) => ConceptIndex;
}

/** Turns [[id|alias]] into links to concept pages; unknown ids fail the build. */
export const remarkWikilinks: Plugin<[WikilinkOptions], Root> = ({ getIndex }) => {
  return (tree, file) => {
    const lang = localeFromPath(file.path);
    if (!lang) return; // not a concept file (e.g. a page)
    visit(tree, "text", (node: Text, i, parent) => {
      if (!parent || i === undefined || parent.type === "link") return;
      const links = parseWikilinks(node.value);
      if (links.length === 0) return;

      const parts: PhrasingContent[] = [];
      let last = 0;
      for (const l of links) {
        const target = getIndex(false).get(lang)?.get(l.id) ?? getIndex(true).get(lang)?.get(l.id);
        if (!target) {
          return file.fail(`Unknown concept [[${l.id}]] (no src/content/concepts/${lang}/${l.id}.mdx)`, node);
        }
        if (l.index > last) parts.push({ type: "text", value: node.value.slice(last, l.index) });
        const link: Link = {
          type: "link",
          url: conceptUrl(lang, l.id, l.anchor),
          children: [{ type: "text", value: l.alias ?? target.title }],
          data: { hProperties: { className: ["wikilink"], "data-concept": l.id } },
        };
        parts.push(link);
        last = l.index + l.raw.length;
      }
      if (last < node.value.length) parts.push({ type: "text", value: node.value.slice(last) });
      parent.children.splice(i, 1, ...(parts as typeof parent.children));
      return [SKIP, i + parts.length];
    });
  };
};
