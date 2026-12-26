import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";
import { domainIds } from "./lib/domains";
import { maxLevel } from "./lib/levels";

// One concept = one file: src/content/concepts/<lang>/<id>.mdx (Obsidian-style vault).
// The id (file name) is shared by every translation of the concept.
const concepts = defineCollection({
  loader: glob({ pattern: "*/*.mdx", base: "./src/content/concepts" }),
  schema: z.object({
    title: z.string().min(1).max(80),
    summary: z.string().min(1).max(240),
    domain: z.enum(domainIds),
    // Difficulty (lib/levels.ts): 0 = the very first steps … 5 = the most advanced. Shown as a number only.
    level: z.number().int().min(0).max(maxLevel),
    tags: z.array(z.string().max(40)).max(10).default([]),
    // Ids of concepts to understand first (same locale). Must exist; no cycles.
    prerequisites: z.array(z.string().regex(/^[a-z0-9-]+$/)).default([]),
    draft: z.boolean().default(false),
  }),
});

export const collections = { concepts };
