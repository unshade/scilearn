import { getCollection, type CollectionEntry } from "astro:content";
import { linkedIds } from "../markdown/wikilink";
import { buildGraph, type ConceptGraph, type ConceptMeta } from "./graph";

export type ConceptEntry = CollectionEntry<"concepts">;

export interface LocaleConcepts {
  entries: Map<string, ConceptEntry>;
  graph: ConceptGraph;
  byId: Map<string, ConceptMeta>;
}

const cache = new Map<string, Promise<LocaleConcepts>>();

/** All published concepts of a locale and their graph. Throws (fails the build) on any
 *  unknown prerequisite/link or prerequisite cycle. */
export function loadConcepts(lang: string): Promise<LocaleConcepts> {
  let p = cache.get(lang);
  if (!p) {
    p = load(lang);
    if (import.meta.env.PROD) cache.set(lang, p);
  }
  return p;
}

async function load(lang: string): Promise<LocaleConcepts> {
  const all = await getCollection("concepts", (e) => e.id.startsWith(`${lang}/`) && !e.data.draft);
  const entries = new Map(all.map((e) => [slugOf(e), e]));
  const metas: ConceptMeta[] = all.map((e) => ({
    id: slugOf(e),
    title: e.data.title,
    summary: e.data.summary,
    domain: e.data.domain,
    level: e.data.level,
    prerequisites: e.data.prerequisites,
    links: linkedIds(e.body ?? ""),
  }));
  const { graph, errors } = buildGraph(metas);
  if (errors.length) throw new Error(`Invalid concept graph (${lang}):\n- ${errors.join("\n- ")}`);
  return { entries, graph, byId: new Map(metas.map((m) => [m.id, m])) };
}

export function slugOf(entry: ConceptEntry): string {
  return entry.id.slice(entry.id.indexOf("/") + 1);
}
