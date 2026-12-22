import { unified } from "@astrojs/markdown-remark";
import mdx from "@astrojs/mdx";
import react from "@astrojs/react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";
import rehypeKatex from "rehype-katex";
import remarkMath from "remark-math";
import { defaultLocale, locales } from "./src/i18n/config";
import { calloutLabels } from "./src/i18n/ui";
import { loadConceptIndex, type ConceptIndex } from "./src/markdown/concept-index";
import { remarkCallouts } from "./src/markdown/remark-callouts";
import { remarkWikilinks } from "./src/markdown/remark-wikilinks";

const conceptsDir = new URL("./src/content/concepts/", import.meta.url).pathname;
let index: ConceptIndex | undefined;
// Re-read on demand so `astro dev` picks up concepts created after start-up.
const getIndex = (refresh: boolean) => (index = !index || refresh ? loadConceptIndex(conceptsDir) : index);

export default defineConfig({
  // Fully static: every concept is prerendered; the Go API is a separate service (ADR 0006).
  output: "static",
  trailingSlash: "always",
  i18n: {
    locales: [...locales],
    defaultLocale,
    routing: { prefixDefaultLocale: true, redirectToDefaultLocale: true },
  },
  redirects: { "/": `/${defaultLocale}/` },
  // unified (remark/rehype) instead of Astro 7's default Sätteri: we rely on remark-math and
  // rehype-katex, and on our own remark plugins (ADR 0007).
  markdown: {
    processor: unified({
      remarkPlugins: [
        remarkMath,
        [remarkWikilinks, { getIndex }],
        [remarkCallouts, { labels: calloutLabels(), defaultLang: defaultLocale }],
      ],
      rehypePlugins: [rehypeKatex],
    }),
  },
  integrations: [react(), mdx()],
  vite: { plugins: [tailwindcss()] },
});
