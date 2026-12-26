# 0016 — Difficulty levels and the "see it, say it, formalise it" format

Status: Accepted

## Context
The project exists for people who understand maths by **seeing it work** and who need a plain
explanation before the abstract one. Courses start from the very first steps (counting) and go
up; later we want roadmaps (paths through the graph by level).

## Decision
- Every concept has a required `level` from **0** (the very first steps) to **5** (the most
  advanced), in `web/src/lib/levels.ts`. **Only the number is shown** ("Niveau 2"): no ages and no
  school stage names. Learners may come back to basics at any age or with learning difficulties;
  a label like "6–7 ans" or "Primaire" would make them feel judged.
  It is shown as a badge (concept properties, home), groups the explorer (domain › level ›
  concepts), orders concepts (`learningOrder`: level, then prerequisites, then title) and is
  exported in `graph.json` for roadmaps. The build fails if a prerequisite has a higher level
  than the concept that needs it.
- Every concept follows the same four parts, in this order:
  1. **Voir**: an interactive animation first (a widget), with one sentence on what to try;
  2. **En mots simples**: `> [!simple]` callout in everyday words, often with `> [!analogy]`;
  3. **La version abstraite**: `[!definition]`, `[!theorem]`, `[!property]`, short proofs in
     folded `[!proof]-` callouts, linking back to what was seen;
  4. **Exercices**: quizzes and numeric answers, with pictures (`<Dots>`, `<NumberLine>`, no
     import needed) and interactive exercises when possible.
- New object-based scenes use the kits: `components/objects` (`TokenField`: tokens with stable ids
  glide between layouts; `Dots`; `tens.ts` geometry for tens and units), `components/numberline`,
  and the step player (`useStepper`, `StepControls`, `Caption`).

## Consequences
+ The same reading experience everywhere; level 0 needs no prior knowledge.
+ Roadmaps can be built from `level` + prerequisites without changing content.
− Levels are a judgement call per concept: compare with neighbouring concepts in the graph.
− Never add ages or school names to levels, in the UI or in content.
