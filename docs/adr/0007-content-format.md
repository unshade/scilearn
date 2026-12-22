# 0007 — Content format: one concept per MDX file, Obsidian conventions

Status: Accepted

## Decision
- **One concept = one file**: `web/src/content/concepts/<lang>/<id>.mdx`. The file name is the
  concept id, shared by every translation, and the target of links. A concept is a small "piece
  of science", not a chapter: split rather than grow.
- Frontmatter (validated by the content collection, `src/content.config.ts`):
  `title`, `summary`, `domain` (from `src/lib/domains.ts`), `tags`, `prerequisites` (ids), `draft`.
- Body is Markdown + **Obsidian conventions**, so the folder also reads well as an Obsidian vault:
  - math: `$…$` and `$$…$$` (remark-math + rehype-katex, rendered at build time);
  - links: `[[id]]`, `[[id|text]]`, `[[id#section|text]]` (`src/markdown/remark-wikilinks.ts`);
    text defaults to the target's title; an unknown id fails the build;
  - callouts: `> [!definition] Title`, `[!theorem]`, `[!property]`, `[!example]`, `[!note]`,
    `[!tip]`, `[!warning]`, `[!intuition]`; foldable with `[!proof]-` (closed) / `+` (open)
    (`src/markdown/remark-callouts.ts`; labels are localized UI strings).
- MDX adds components: exercises (`<Quiz>`, `<Choice>`, `<Explanation>`, `<NumericAnswer>`) are
  available without import; widgets are imported and hydrated
  (`import X from "../../../widgets/X"` then `<X client:visible />`). Obsidian shows the JSX as
  text; everything else renders there too.
- Astro 7 renders Markdown with Sätteri by default. We use the **unified** processor
  (`@astrojs/markdown-remark`) because we rely on remark-math, rehype-katex and our own remark
  plugins; revisit when Sätteri has equivalent math support.

## Rejected
- Markdoc: stricter, but awkward for widget-heavy content. Plain Markdown: no components.
- Concepts in the database: no review, no diff, no build-time validation.

## Consequences
+ A new concept is a PR with one file (`task concept:new -- <id>`), reviewed like code.
− Authors must keep JSX valid; the build tells them where it is not.
