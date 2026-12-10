---
name: grammar-after-2-0
description:
  Spelling still open after 3.0's grammar batch: a ChimeraX-style site syntax,
  ids on structures, the alignment flags as one object, what the msa lookup
  still leaves out, one key for a colour and a mark over one column, text per
  residue, menu entries for residue and position, the host colour equality
  cases at the next devDependency bump, the ordinal deal and a constant
  colour's key entry on the view's colour.
---

What 3.0 and 3.1 settled is the grammar `docs/sessions.md` describes; what was
declined is a sentence at the code that would re-try it (`LOOKUP_OPS`,
`syncResidueMarks`, `markLegend`).

- Site syntax: a bare `G` is the component, every guanine, and `G:*` the chain
  (`src/ProteinView/residueSpec.ts`), so a chain named like a component reads as
  the component. ChimeraX's `/G` (chain), `:12` (residue), `@CA` (atom) and `#2`
  (model) say which is meant, and `#2/A:248` could absorb a mark's and a
  distance's `structure` index into the site.
- Ids on structures: marks and distances name a structure by its index, which a
  removal renumbers (`withoutStructure`), and the `structure` color field keys a
  volatile `structureId`. A stored id per structure would let both name the same
  structure across a removal and a reload.
- Launch flags: `showAlignment` and the settings that do nothing without it
  (`showProteinTracks`, `showAllFeatureTracks`, `compactTracks`,
  `autoScrollAlignment`, the `requires` lists of `DISPLAY_SETTINGS` in
  `src/ProteinView/model.ts`) could nest as
  `alignment: { show, tracks: {...} }`, one object as `surface` is, in a major
  with no lift of the flat flags.
- The `msa` lookup (`msaColumnStatus`, `src/ProteinView/alignmentDomains.ts`)
  takes `smallest` alone (`MSA_OPS`, `src/ProteinView/color/setting.ts`): a
  `count` of the features over a residue, or `distinct` accessions, would need
  the transcript's every residue as the records' positions, as ClinVar's
  `positions` are. It reads the colors msaview's `connectedDomains.colors` pins
  per field as an ordinal scale, so a mark's `filter`, a ramp and a constant are
  not read; feature fields arrive as names, so a ramp would want numbers first.
- The colour menu's "Domains from the alignment" writes `alignmentDomain`,
  colored by accession; coloring by the field the alignment colors its features
  by, such as `type`, is a lookup of that field the menu does not offer. An
  entry per field of `connectedDomains.colors` would fit the menu's budget.
- One key for a colour and a mark over one column: the view's key and a
  field-colored mark's key list apart (`markColorKeys` in
  `src/ProteinView/model.ts`, the header's `ColorKey`s), so a mark reading the
  view's own column through the same scale repeats the view's key. The host
  merges sections with the same scale and title; doing so here would put the
  mark's entries in a group of the view's key.
- `atoms` (`MARK_ATOMS`, `src/ProteinView/residueMarks.ts`) offers `all` and
  `sidechain`; `backbone`, the atoms `ProteinBackboneAtoms` names, is the third
  selection Mol\* makes and no mark has asked for it.
- Text per residue: a text mark refuses a `filter`, since writing text on each
  residue a filter passes needs `encoding.text.field`, which no mark reads yet
  (`placementProblems` in `src/ProteinView/markProblems.ts`).
- Colour menu: `residue` and `position` color from a launch, a session or
  `setColor`, but the header's palette menu lists `PROTEIN_FIELDS` alone
  (`src/ProteinView/components/ProteinViewHeader.tsx`), so neither has an entry
  there.
- Host colour equality: at the next `@jbrowse/core` devDependency bump, hold
  `src/ProteinView/color/paint.test.ts` to the release for ramp `names` and
  `invalid`, the categorical schemes (held to the vendored
  `src/vendor/jbrowse-color/categoricalSchemes.ts` until then), a `range`
  shorter than its domain filled from the scheme, and the ordinal deal of an
  unlisted value, which reads the wide palette without its greys and near-whites
  (5.0.0-beta.25, the vendored `categoricalScale.ts`; beta.19's palette has 40
  entries, so `paint.test.ts` compares a deal with the release only where the
  written range or `unknown` colors every value).
- Scheme over a preset: a written `scheme` with no `range` drops the field
  preset's `range` and `unknown` here (`presetsUnderScheme`,
  `src/ProteinView/color/presets.ts`), while the host's `withPreset` fills the
  preset `range` under it, so the host paints the preset and its
  `categorical-scheme` notice says the default ramp; worth raising upstream.
- Constant color key: the host's display color takes `{ value, name }`, a
  constant's key entry, which the view's own `encoding.color` refuses as no
  member of a channel; a mark's constant takes it.
- Contradictions across predicates: a residue-table field whose predicates
  together pass no value is a line beside `equal` beside `oneOf`
  (`filterPairLines`): a launch, `addStructure` and `applyFigure` refuse it, and
  a saved session opens and draws nothing there under a banner line. A lookup's
  `from.filter` is not checked, since a feature field can hold a list, which
  passes `equal` A beside `equal` B. Refusing it on load too would be one rule
  for every input, at the cost of a saved session with `chains` against its
  filter not opening at all.
- Unread lookups under a new color: the color menu and the genome-track dialog
  keep every `values` lookup and the columns a filter or mark reads
  (`keptBesideColor`), and drop the rest, so a lookup only an earlier color read
  goes with it.
- Held slots: `dealColors` (`src/ProteinView/color/paint.ts`) deals each paint
  with a fresh `HeldSlots`, so a value can change color when another joins the
  batch and takes its slot or a near twin; the host keeps one per owner
  (`heldSlotsOf`) for the session. A volatile map on the view would hold them.
- A saved view that fails its check: since 5.0 no lift or drop softens a saved
  session, so a view whose color, filters or marks the view refuses throws in
  its `preProcessSnapshot`, and the host shows its session error for the whole
  session, genome views included. Checking a view without failing the session
  would need the view to open in an error state of its own.
