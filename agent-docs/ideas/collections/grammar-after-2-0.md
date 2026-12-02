---
name: grammar-after-2-0
description:
  Spelling gaps a review of the 2.0 colour and filter grammar left for a later
  major or an additive release, such as one residue table for filter and colour,
  lookup sources in place of source-named fields, the duplicate `chains`, and
  marks that are text or index structures.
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
- Fields that name a source: `alignmentDomain` (the connected MSA's drawn
  features, by accession), `clinvarPathogenicCount` (ClinVar fetched, filtered
  to pathogenic, counted per codon) and `alphaMissense` (fetched, mean per
  residue) each fold a source, and sometimes a filter and an aggregate, into one
  name, where the `lookup` step spells the same join with a `trackId`. General
  spelling: more `from` kinds on `lookup`, `{ view: <msa view id> }` (its drawn
  features as `accession`, `name`, `kind` columns, and later its per-column
  values such as conservation, which nothing expresses today) and
  `{ source: 'clinvar' | 'alphaMissense' }` (records taking `filter` and `ops`
  as a track's do), with the three fields lifted to it on load. Additive; owner
  raised it 2026-12-02. msaview's `connectedDomains` getter is the contract the
  view source reads and keeps its shape until it carries column values.
- Marks:
  - `mark: 'none'` with a `label` is a text mark by another name.
  - `structure` is an index in `marks` but a categorical field in
    `encoding.color`.
  - `marks[].legend` is a string, where a channel's `legend` is an object of key
    settings; a mark's error message names the difference.
- Host side: a preset's `domain` is typed `string[]` (`colorScale.ts`), which is
  why threshold cuts were once taught as strings; a numeric `FieldPreset.domain`
  would end that.
