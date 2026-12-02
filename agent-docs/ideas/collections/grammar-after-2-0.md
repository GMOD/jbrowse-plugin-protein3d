---
name: grammar-after-2-0
description:
  Spelling gaps still open after 3.0's grammar batch, such as the alignment
  domains' sites layer as a filter mark, a mark's `structure` index and string
  `legend`, text per residue, and a numeric preset domain on the host.
---

A Fable review of the 2.0 spelling (2026-11-28) passed these as safe to leave
past the freeze. `valid`, CSS mark colours and `surface.show` landed in 2.x; one
residue table for filter, colour and marks, `chains` as a predicate, text marks
and filter marks landed in 3.0 (`docs/sessions.md`, "Upgrading from 2.x"). `sum`
was declined (see `LOOKUP_OPS`).

- Alignment domains: `alignmentDomain` (the connected MSA's drawn features, by
  accession) still names its source, as `exon` and `plddt` do, and its sites
  draw as a hidden side-chain sticks layer
  (`src/ProteinView/alignmentSites.ts`). A filter mark could now express most of
  that layer, a `sticks` mark filtered and coloured by an alignment-site field,
  but four things are missing: a mark draws whole residues, not side chains
  alone (an atom selection member); marks draw in list order with no "smaller
  entry on top"; the sites are read live from msaview's `connectedDomains`,
  where a lookup reads its source once through the loader cache, so the field
  needs a computed source path; and the key's two groups (domains, sites) would
  be two mark keys titled apart. A mark colour by `alignmentDomain` is refused
  until then. Declined for now: `smallest`, a `viewId` on `from`, and ClinVar
  `stars`, `reviewStatus` and `clinvarId`, which nothing reads.
- Marks:
  - `structure` is an index in `marks` but a categorical field in
    `encoding.color`. A filter mark with no `structure` already draws on every
    structure; marks living on their structure entry would end the index.
  - `marks[].legend` is a string, where a channel's `legend` is an object of key
    settings; a mark's error message names the difference, and a string legend
    beside a field colour is refused.
  - Text on each residue a filter passes needs `encoding.text.field`, which no
    mark reads yet, so a text mark refuses a `filter`.
  - Only the view's colour lifts a field that names a source (`alphaMissense`,
    `clinvarPathogenicCount`) to its lookup; a mark's filter or colour needs the
    step written in `transform`.
- `residue` colours N to C from a launch or session but has no entry in the
  colour menu, which lists the protein fields and sources, not the residue
  table.
- Host side: a preset's `domain` is typed `string[]` (`colorScale.ts`), which is
  why threshold cuts were once taught as strings; a numeric `FieldPreset.domain`
  would end that.
