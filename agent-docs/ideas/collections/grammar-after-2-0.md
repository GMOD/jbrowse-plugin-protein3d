---
name: grammar-after-2-0
description:
  Spelling gaps a review of the 2.0 colour and filter grammar left for a later
  major or an additive release, such as one residue table for filter and colour,
  `valid`, `sum`, and the duplicate `chains`.
---

A Fable review of the 2.0 spelling (2026-11-28) passed these as safe to leave
past the freeze:

- `chains` compiles to exactly `{ field: 'chain', oneOf }`
  (`src/ProteinView/residueFilter.ts`), so it duplicates `filter`. ADR-238's
  point was one predicate list. Converting it costs one lift; keeping it as a
  shorthand is defensible.
- One residue table, two field sets: `filter` reads `residue`, `chain` and
  lookup columns, while colour reads the protein fields and lookup columns. So
  `filter: [{ field: 'plddt', gte: 70 }]` and `color: { field: 'residue' }` are
  both refused. This is the largest gap in a guessable grammar, and closing it
  is additive.
- The host's `valid` predicate is missing
  (`src/ProteinView/fieldPredicates.ts`), so a filter has no way to say
  "residues with no value".
- The lookup's `ops` lack the host's `sum`.
- Marks:
  - `mark: 'none'` with a `label` is a text mark by another name.
  - `structure` is an index in `marks` but a categorical field in
    `encoding.color`.
  - A mark's colour takes only `#rrggbb` (`src/ProteinView/markEncoding.ts`),
    where `encoding.color.value` takes any CSS colour.
- `surface.show`: the host turns a part off with `show: false` and keeps its
  settings. The surface still turns off by being unset.
- log, symlog and `domainQuantile` paint as if absent, with a notice. Saved
  pictures change once they are implemented; refusing them until then would
  freeze more safely, but that reverses an owner ruling.
- Host side: a preset's `domain` is typed `string[]` (`colorScale.ts`), which is
  why threshold cuts were once taught as strings; a numeric `FieldPreset.domain`
  would end that.
