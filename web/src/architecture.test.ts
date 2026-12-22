// Guards the frontend layering (ADR 0015). Each rule names the file that breaks it.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";

const src = new URL(".", import.meta.url).pathname;

function files(dir: string, ext = /\.(ts|tsx|astro)$/): string[] {
  return readdirSync(join(src, dir)).flatMap((name) => {
    const path = join(src, dir, name);
    if (statSync(path).isDirectory()) return files(join(dir, name), ext);
    return ext.test(name) && !name.endsWith(".test.ts") ? [path] : [];
  });
}

const read = (path: string) => readFileSync(path, "utf8");
const rel = (path: string) => relative(src, path);
const importsOf = (code: string) => [...code.matchAll(/^\s*import[^"']*["']([^"']+)["']/gm)].map((m) => m[1]);

describe("frontend architecture (ADR 0015)", () => {
  it("lib/ is pure: no React, DOM libraries or components", () => {
    const offenders = files("lib").filter((f) =>
      importsOf(read(f)).some((i) => /^(react|react-dom|mafs|@react-three|three|sigma)\b/.test(i) || i.includes("components/")),
    );
    expect(offenders.map(rel)).toEqual([]);
  });

  it("every lib/ module has a test", () => {
    const untested = files("lib", /\.ts$/)
      .filter((f) => !/utils\.ts$|concepts\.ts$|layout\.ts$|format\.ts$/.test(f)) // thin wrappers, covered via callers
      .filter((f) => {
        try {
          return !statSync(f.replace(/\.ts$/, ".test.ts")).isFile();
        } catch {
          return true;
        }
      });
    expect(untested.map(rel)).toEqual([]);
  });

  it("widgets never import other widgets (shared parts go into a kit)", () => {
    const offenders = files("widgets").filter((f) => importsOf(read(f)).some((i) => /widgets\//.test(i) || /^\.\/[A-Z]/.test(i)));
    expect(offenders.map(rel)).toEqual([]);
  });

  it("kits do not depend on widgets or content", () => {
    const offenders = ["components/widget", "components/plot", "components/three"]
      .flatMap((d) => files(d))
      .filter((f) => importsOf(read(f)).some((i) => /widgets\/|content\//.test(i)));
    expect(offenders.map(rel)).toEqual([]);
  });

  it("no hand-made controls outside components/ui (use shadcn)", () => {
    const offenders = [...files("widgets"), ...files("components")]
      .filter((f) => !rel(f).startsWith("components/ui/"))
      .filter((f) => /<(button|select|input)\b/.test(read(f).replace(/\{\/\*[\s\S]*?\*\/\}/g, "")))
      .filter((f) => {
        // Astro exercise components render native elements styled with shadcn classes.
        const code = read(f);
        return !(f.endsWith(".astro") && /buttonVariants|inputClassName/.test(code));
      });
    expect(offenders.map(rel)).toEqual([]);
  });

  it("widgets lay out through WidgetFrame and speak through useLocale", () => {
    const offenders = files("widgets").filter((f) => {
      const code = read(f);
      return !code.includes("WidgetFrame") || !code.includes("useLocale") || /useTranslations|<figure/.test(code);
    });
    expect(offenders.map(rel)).toEqual([]);
  });
});
