# TODO

Work kept in the repo but not published yet. v1 publishes **Addition** and **Transformée de Fourier**.

## Série de Fourier (postponed after v1)

- Content: `web/src/content/concepts/fr/serie-de-fourier.mdx`, written and verified, marked
  `draft: true` (drafts are filtered out of pages, explorer, graph and `graph.json`).
- Sections: a repeating signal in the winding machine (`maxDuration` slider: only whole speeds
  remain), why only whole speeds (each period = the same drawing rotated by ξ turns), drawing with
  circles (`Epicycles`, circles turning both ways, `k < 0`), Fourier coefficients, series theorem,
  link with the transform (folded proof), 4 exercises.
- e2e: `web/e2e/series.spec.ts`, skipped while draft.
- To publish:
  1. remove `draft: true` from the frontmatter;
  2. remove the `test.skip` line in `web/e2e/series.spec.ts`, and the "drafts" test in
     `web/e2e/graph.spec.ts` (or point it at another draft);
  3. graph/navigation e2e: 3 concepts, add "Série de Fourier";
  4. add back the bridge at the end of "3. La machine à enrouler" in `transformee-de-fourier.mdx`:

     ```md
     > [!note] Et si le signal se répète ?
     > Un signal qui recommence à l'identique (une note tenue, un dessin qu'on retrace) ne contient que
     > des fréquences entières, et on peut le refaire avec des cercles qui tournent : c'est la
     > [[serie-de-fourier|série de Fourier]], la suite de ce concept.
     ```

## Widgets used by no published course

Kept, covered only by typecheck and the architecture test (their e2e specs were deleted with
their courses): `Counting`, `Compare`, `PlaceValue`, `Pairing`, `ColumnAddition`,
`FunctionMachine`, `DerivativeExplorer`, `TangentChallenge`, `VectorAddition`, `Projectile3D`,
and now `Epicycles` (used only by the draft series). Decide: showcase page with tests, or delete.
