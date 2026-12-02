---
name: grammar-after-2-0
description:
  Spelling gaps a review of the 2.0 colour and filter grammar left for a later
  major or an additive release, such as one residue table for filter and colour,
  the duplicate `chains`, and marks that are text or index structures.
---

A Fable review of the 2.0 spelling (2026-11-28) passed these as safe to leave
past the freeze. `valid`, CSS mark colours and `surface.show` have since landed;
`sum` was declined (see `LOOKUP_OPS`).

- `chains` compiles to exactly `{ field: 'chain', oneOf }`
  (`src/ProteinView/residueFilter.ts`), so it duplicates `filter`. ADR-238's
  point was one predicate list. Converting it costs one lift; keeping it as a
  shorthand is defensible.
- One residue table, two field sets: `filter` reads `residue`, `chain` and
  lookup columns, while colour reads the protein fields and lookup columns. So
  `filter: [{ field: 'plddt', gte: 70 }]` and `color: { field: 'residue' }` are
  both refused. This is the largest gap in a guessable grammar, and closing it
  is additive.
- Marks:
  - `mark: 'none'` with a `label` is a text mark by another name.
  - `structure` is an index in `marks` but a categorical field in
    `encoding.color`.
  - `marks[].legend` is a string, where a channel's `legend` is an object of key
    settings; a mark's error message names the difference.
- Host side: a preset's `domain` is typed `string[]` (`colorScale.ts`), which is
  why threshold cuts were once taught as strings; a numeric `FieldPreset.domain`
  would end that.
