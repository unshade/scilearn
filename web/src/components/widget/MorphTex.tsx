import katex from "katex";
import { useEffect, useLayoutEffect, useMemo, useRef } from "react";

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

interface Props {
  /** LaTeX whose pieces are tagged with \htmlClass{k-<key>}{…}. */
  tex: string;
  duration?: number;
  /** Where newly substituted pieces (class `sub`) fly in from, e.g. the machine's chip. The
   *  piece they replace fades out in place. */
  flyFrom?: () => DOMRect | null;
}

const keyOf = (el: Element) => [...el.classList].find((c) => c.startsWith("k-"));
// Glyph-level pieces only: containers (a .mord wrapping x²) must not fade with their children.
const leaves = (scope: Element) =>
  [...scope.querySelectorAll<HTMLElement>(".katex-html *")].filter(
    (el) => el.classList.contains("frac-line") || (el.childElementCount === 0 && (el.textContent ?? "").trim() !== ""),
  );

/**
 * Manim-like formula transition. When `tex` changes, every piece whose key exists in both
 * formulas glides and scales from its old box to its new one (FLIP); the rest cross-fades.
 * Respects prefers-reduced-motion.
 */
export default function MorphTex({ tex, duration = 900, flyFrom }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const previous = useRef<{ html: string; rects: Map<string, DOMRect>; subs: Set<string>; groups: Set<string> } | null>(null);
  const html = useMemo(
    () =>
      katex.renderToString(tex, {
        displayMode: true,
        throwOnError: false,
        trust: (ctx) => ctx.command === "\\htmlClass",
        strict: false,
      }),
    [tex],
  );

  useIsoLayoutEffect(() => {
    const root = box.current;
    const current = root?.querySelector<HTMLElement>(".morph-current");
    if (!root || !current) return;
    const origin = root.getBoundingClientRect();
    const rel = (r: DOMRect) => new DOMRect(r.left - origin.left, r.top - origin.top, r.width, r.height);
    const measure = (scope: Element) => {
      const rects = new Map<string, DOMRect>();
      for (const el of scope.querySelectorAll("[class*='k-']")) {
        const k = keyOf(el);
        if (k) rects.set(k, rel(el.getBoundingClientRect()));
      }
      return rects;
    };
    const rects = measure(current);
    const keyed = [...current.querySelectorAll("[class*='k-']")];
    const subs = new Set(keyed.filter((el) => el.classList.contains("sub")).map((el) => keyOf(el)!));
    // Keys that wrap other keys (e.g. 3² wraps 3 and 2): when such a key becomes a single piece
    // (9), the old group cross-fades into it instead of being stretched.
    const groups = new Set(keyed.filter((el) => el.querySelector("[class*='k-']")).map((el) => keyOf(el)!));
    const before = previous.current;
    previous.current = { html, rects, subs, groups };
    if (!before || before.html === html || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // Matched pieces that contain no other matched piece move on their own.
    const matched = [...current.querySelectorAll("[class*='k-']")].filter((el) => {
      const k = keyOf(el);
      return k && before.rects.has(k);
    });
    const moving = matched.filter((el) => !matched.some((other) => other !== el && el.contains(other)));
    // Manim's default "smooth" rate function is an ease-in-out.
    const easing = "cubic-bezier(0.45, 0, 0.25, 1)";
    const stagger = duration * 0.45;

    // Pieces that just became a substituted value fly in from `flyFrom`, one after the other.
    const source = flyFrom?.();
    const flying = source ? moving.filter((el) => el.classList.contains("sub") && !before.subs.has(keyOf(el)!)) : [];
    const flyingKeys = new Set(flying.map(keyOf));
    const reduced = new Set(moving.map((el) => keyOf(el)!).filter((k) => before.groups.has(k) && !flyingKeys.has(k)));
    const movingKeys = new Set(moving.filter((el) => !flyingKeys.has(keyOf(el)) && !reduced.has(keyOf(el)!)).map(keyOf));

    // The old formula stays on top as a ghost: pieces that move are hidden in it, a piece being
    // replaced by a flying value fades when that value lands, everything else fades out.
    const ghost = document.createElement("div");
    ghost.className = "morph-ghost";
    ghost.setAttribute("aria-hidden", "true");
    ghost.innerHTML = before.html;
    root.appendChild(ghost);
    const replaced = new Map<string, Element>();
    for (const el of ghost.querySelectorAll("[class*='k-']")) {
      const k = keyOf(el)!;
      if (movingKeys.has(k)) (el as HTMLElement).style.visibility = "hidden";
      else if (flyingKeys.has(k)) replaced.set(k, el);
    }
    const fades: Animation[] = [];
    flying.forEach((el, i) => {
      const old = replaced.get(keyOf(el)!);
      if (old) fades.push(old.animate([{ opacity: 1 }, { opacity: 0 }], { duration: duration * 0.35, delay: i * stagger + duration * 0.75, fill: "forwards" }));
    });
    for (const leaf of leaves(ghost)) {
      if ([...replaced.values()].some((r) => r.contains(leaf)) || leaf.closest("[style*='visibility: hidden']")) continue;
      fades.push(leaf.animate([{ opacity: 1 }, { opacity: 0 }], { duration: duration * 0.6, easing, fill: "forwards" }));
    }
    Promise.allSettled(fades.map((a) => a.finished)).then(() => ghost.remove());

    flying.forEach((el, i) => {
      const to = rects.get(keyOf(el)!)!;
      const from = rel(source!);
      const dx = from.left + from.width / 2 - (to.left + to.width / 2);
      const dy = from.top + from.height / 2 - (to.top + to.height / 2);
      el.animate(
        [
          { transform: `translate(${dx}px, ${dy}px) scale(1.25)` },
          { transform: "none" },
        ],
        { duration: duration * 1.1, delay: i * stagger, easing, fill: "backwards" },
      );
    });
    for (const el of moving as HTMLElement[]) {
      if (flyingKeys.has(keyOf(el))) continue;
      const from = before.rects.get(keyOf(el)!)!;
      const to = rects.get(keyOf(el)!)!;
      const sx = to.width ? from.width / to.width : 1;
      const sy = to.height ? from.height / to.height : 1;
      const isReduced = reduced.has(keyOf(el)!);
      el.animate(
        [
          {
            transformOrigin: "0 0",
            transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${isReduced ? 1 : sx}, ${isReduced ? 1 : sy})`,
            opacity: isReduced ? 0 : 1,
          },
          { transformOrigin: "0 0", transform: "none", opacity: 1 },
        ],
        { duration, easing },
      );
    }
    // New pieces fade in once the moving ones are on their way.
    for (const leaf of leaves(current)) {
      if (moving.some((m) => m.contains(leaf))) continue;
      leaf.animate([{ opacity: 0 }, { opacity: 1 }], { duration: duration * 0.6, delay: duration * 0.4, easing, fill: "backwards" });
    }
  }, [html]);

  return (
    <div ref={box} className="morph-tex">
      <div className="morph-current" dangerouslySetInnerHTML={{ __html: html }} />
    </div>
  );
}
