# 0014 — UI components: shadcn/ui on Tailwind v4, neutral theme

Status: Accepted

## Context
Hand-written purple buttons, inputs and sliders looked inconsistent with the clean, Obsidian-like
layout. We want standard, accessible controls and one visual language.

## Decision
- **shadcn/ui** (style new-york, base colour **neutral**, Radix primitives) on **Tailwind v4**
  (`@tailwindcss/vite`). Components are generated into `web/src/components/ui/` and owned by us
  (`pnpm dlx shadcn@latest add <name>`; `components.json` holds the aliases).
- Tailwind **preflight is not loaded** (`src/styles/tailwind.css` imports only theme + utilities):
  notes rely on browser defaults for headings and lists. The handful of preflight rules the
  components need (font inheritance, button reset, border colour, `[hidden]`) are restated in a
  `base` layer; the layer order is declared first so utilities win.
- React widgets use the components (`Button`, `Input`, `Label`, `Slider`, `Select`). Astro
  exercise components use the same classes without React: `buttonVariants(...)` and
  `inputClassName` imported in the frontmatter.
- Colours come from the shadcn tokens (`--foreground`, `--border`, `--primary`, `--success`,
  `--destructive`…). No accent colour in the UI: primary actions are black, secondary ones outline,
  links are text-coloured with a light underline. Colour is kept for meaning only: domains,
  callout types, curves, and `--math` (blue) for values that change in a formula.
- Small accessibility fix in our copy of `ui/slider.tsx`: `aria-label` is forwarded to the thumb
  (the element with `role="slider"`).

## Consequences
+ Consistent, accessible controls; new UI pieces come from the shadcn registry.
− The CLI misreads the `utils` alias when `src/lib/utils.ts` does not exist yet (it installed an
  unrelated npm package `cn`): keep `src/lib/utils.ts` and check the diff after `shadcn add`.
