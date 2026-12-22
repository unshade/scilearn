// Obsidian-style links between concepts: [[id]], [[id|alias]], [[id#section|alias]].
// The id is the concept's file name (without extension) in the same locale.

export interface Wikilink {
  raw: string;
  id: string;
  anchor?: string;
  alias?: string;
  index: number;
}

export const wikilinkPattern = () => /\[\[([^\]|#\n]+)(?:#([^\]|\n]+))?(?:\|([^\]\n]+))?\]\]/g;

export function parseWikilinks(text: string): Wikilink[] {
  const out: Wikilink[] = [];
  for (const m of text.matchAll(wikilinkPattern())) {
    out.push({
      raw: m[0],
      id: m[1].trim(),
      anchor: m[2]?.trim() || undefined,
      alias: m[3]?.trim() || undefined,
      index: m.index ?? 0,
    });
  }
  return out;
}

/** Ids linked from a Markdown body, deduplicated, ignoring fenced and inline code. */
export function linkedIds(body: string): string[] {
  const withoutCode = body.replace(/```[\s\S]*?```/g, "").replace(/`[^`\n]*`/g, "");
  return [...new Set(parseWikilinks(withoutCode).map((l) => l.id))];
}

export function conceptUrl(lang: string, id: string, anchor?: string): string {
  return `/${lang}/concepts/${id}/` + (anchor ? `#${slugifyAnchor(anchor)}` : "");
}

export function slugifyAnchor(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}
