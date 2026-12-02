---
name: grammar-after-2-0
description:
  Spelling gaps a review of the 2.0 colour and filter grammar left for a later
  major or an additive release, such as one residue table for filter and colour,
  the alignment domains as a lookup source, the duplicate `chains`, and marks
  that are text or index structures.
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
- Fields that name a source: `clinvarPathogenicCount` and `alphaMissense` now
  lift to `lookup` steps of `{ source: 'clinvar' | 'alphaMissense' }` (records
  taking `filter` and `ops` as a track's do, with the `distinct` op), keeping
  the field as the column's name with its title and scale
  (`src/ProteinView/color/sources.ts`, `docs/per-residue-values.md`).
  `alignmentDomain` (the connected MSA's drawn features, by accession) still
  names its source, as `exon` and `plddt` do. Its fault is the hidden side-chain
  sticks layer, a `marks` problem, so it waits on the Marks bullet below:
  data-driven marks should arrive once, with that redesign. A live source such
  as msaview's `connectedDomains` needs a computed path, not the loader cache,
  which fetches once; that getter is the contract a view source would read and
  keeps its shape until it carries column values. Declined for now: `smallest`,
  a `viewId` on `from`, and ClinVar `stars`, `reviewStatus` and `clinvarId`,
  which nothing reads.
- Marks:
  - `mark: 'none'` with a `label` is a text mark by another name.
  - `structure` is an index in `marks` but a categorical field in
    `encoding.color`.
  - `marks[].legend` is a string, where a channel's `legend` is an object of key
    settings; a mark's error message names the difference.
- Host side: a preset's `domain` is typed `string[]` (`colorScale.ts`), which is
  why threshold cuts were once taught as strings; a numeric `FieldPreset.domain`
  would end that.
