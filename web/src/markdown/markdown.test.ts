import type { Root } from "mdast";
import remarkMath from "remark-math";
import remarkMdx from "remark-mdx";
import remarkParse from "remark-parse";
import { unified } from "unified";
import { describe, expect, it } from "vitest";
import { localeFromPath, parseFrontmatter, type ConceptIndex } from "./concept-index";
import { remarkCallouts } from "./remark-callouts";
import { remarkWikilinks } from "./remark-wikilinks";
import { linkedIds, parseWikilinks } from "./wikilink";

const index: ConceptIndex = new Map([["fr", new Map([["derivee", { title: "Dérivée" }], ["limite", { title: "Limite" }]])]]);
const path = "/repo/web/src/content/concepts/fr/test.mdx";

async function run(md: string): Promise<Root> {
  const proc = unified()
    .use(remarkParse)
    .use(remarkMdx)
    .use(remarkMath)
    .use(remarkWikilinks, { getIndex: () => index })
    .use(remarkCallouts, { labels: { fr: { theorem: "Théorème", proof: "Démonstration" } }, defaultLang: "fr" });
  return (await proc.run(proc.parse({ value: md, path }), { value: md, path })) as Root;
}

const find = (node: unknown, type: string): any[] => {
  const out: any[] = [];
  const walk = (n: any) => {
    if (n.type === type) out.push(n);
    n.children?.forEach(walk);
  };
  walk(node);
  return out;
};

describe("parseWikilinks", () => {
  it("parses id, alias and anchor", () => {
    expect(parseWikilinks("a [[derivee]] b [[limite#Définition|la limite]]")).toMatchObject([
      { id: "derivee", alias: undefined, anchor: undefined },
      { id: "limite", alias: "la limite", anchor: "Définition" },
    ]);
  });
  it("collects linked ids once and ignores code", () => {
    expect(linkedIds("[[a]] [[b|x]] [[a]] `[[c]]`\n```\n[[d]]\n```")).toEqual(["a", "b"]);
  });
});

describe("remarkWikilinks", () => {
  it("turns wikilinks into links titled after the target", async () => {
    const links = find(await run("Voir [[derivee]] et [[limite|les limites]]."), "link");

    expect(links.map((l) => [l.url, l.children[0].value])).toEqual([
      ["/fr/concepts/derivee/", "Dérivée"],
      ["/fr/concepts/limite/", "les limites"],
    ]);
  });
  it("fails on an unknown concept", async () => {
    await expect(run("Voir [[inconnu]].")).rejects.toThrow(/Unknown concept \[\[inconnu\]\]/);
  });
  it("works inside JSX children", async () => {
    const links = find(await run("<Quiz>\n  Rappel : [[derivee]]\n</Quiz>"), "link");

    expect(links).toHaveLength(1);
  });
});

describe("remarkCallouts", () => {
  it("renders an Obsidian callout as an aside with a localized label and title", async () => {
    const tree = await run("> [!theorem] Rolle $f(a)=f(b)$\n> Corps du théorème.");
    const aside = find(tree, "blockquote")[0];

    expect(aside.data.hName).toBe("aside");
    expect(aside.data.hProperties.className).toEqual(["callout", "callout-theorem"]);
    const [title, body] = aside.children;
    expect(title.children[0].children[0].value).toBe("Théorème");
    expect(find(title, "inlineMath")).toHaveLength(1);
    expect(body.children[0].value).toBe("Corps du théorème.");
  });
  it("foldable callouts become details/summary", async () => {
    const aside = find(await run("> [!proof]-\n> Car."), "blockquote")[0];

    expect(aside.data.hName).toBe("details");
    expect(aside.children[0].data.hName).toBe("summary");
  });
  it("unknown types get a capitalized label; plain quotes are untouched", async () => {
    const [callout, quote] = find(await run("> [!custom]\n> x\n\n> juste une citation"), "blockquote");

    expect(callout.children[0].children[0].children[0].value).toBe("Custom");
    expect(quote.data).toBeUndefined();
  });
});

describe("concept index helpers", () => {
  it("reads the locale from a concept path", () => {
    expect(localeFromPath(path)).toBe("fr");
    expect(localeFromPath("/repo/web/src/pages/index.mdx")).toBeUndefined();
  });
  it("parses frontmatter", () => {
    expect(parseFrontmatter("---\ntitle: Dérivée\nprerequisites: [limite]\n---\nbody")).toEqual({
      title: "Dérivée",
      prerequisites: ["limite"],
    });
    expect(parseFrontmatter("no frontmatter")).toEqual({});
  });
});
