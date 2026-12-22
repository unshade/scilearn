// Reads the title of every concept straight from the files, so the remark plugin can render
// [[id]] with the target's title and reject unknown ids at build time.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { parse } from "yaml";

export type ConceptIndex = Map<string, Map<string, { title: string }>>;

export function parseFrontmatter(source: string): Record<string, unknown> {
  const m = /^---\r?\n([\s\S]*?)\r?\n---/.exec(source);
  if (!m) return {};
  const data = parse(m[1]) as unknown;
  return data && typeof data === "object" ? (data as Record<string, unknown>) : {};
}

/** Builds lang -> id -> {title} from <dir>/<lang>/<id>.mdx. */
export function loadConceptIndex(dir: string): ConceptIndex {
  const index: ConceptIndex = new Map();
  for (const lang of readdirSync(dir)) {
    const langDir = join(dir, lang);
    if (!statSync(langDir).isDirectory()) continue;
    const concepts = new Map<string, { title: string }>();
    for (const file of readdirSync(langDir)) {
      if (!file.endsWith(".mdx")) continue;
      const fm = parseFrontmatter(readFileSync(join(langDir, file), "utf8"));
      const id = file.slice(0, -".mdx".length);
      concepts.set(id, { title: typeof fm.title === "string" ? fm.title : id });
    }
    index.set(lang, concepts);
  }
  return index;
}

/** Locale of a concept file from its path (…/concepts/<lang>/<id>.mdx). */
export function localeFromPath(path: string | undefined): string | undefined {
  return path ? /concepts[\\/]([a-z]{2}(?:-[A-Z]{2})?)[\\/][^\\/]+\.mdx?$/.exec(path)?.[1] : undefined;
}
