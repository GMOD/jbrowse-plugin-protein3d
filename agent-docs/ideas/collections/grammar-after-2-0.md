---
name: grammar-after-2-0
description:
  Spelling still open after 3.0's grammar batch: a ChimeraX-style site syntax,
  ids on structures, the alignment flags as one object, the alignment domains
  as a lookup and a filter mark, text per residue, menu entries for residue and
  position, the host colour equality cases at the next devDependency bump, the
  ordinal deal and a constant colour's key entry on the view's colour.
---

What 3.0 settled is in `docs/sessions.md`, "Upgrading from 2.x"; what was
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
  `alignment: { show, tracks: {...} }`, one object as `surface` is, the flat
  flags lifting on input.
- Alignment domains: `alignmentDomain` is a color field that names its source,
  and its sites draw as a side-chain sticks layer of their own
  (`src/ProteinView/alignmentSites.ts`). The grammar's spelling would be a
  lookup, `{ type: 'lookup', from: { source: 'msa' } }` with fields `accession`
  and `kind`, the color by `accession`, and a `stick` mark with
  `filter: [{ field: 'kind', equal: 'site' }]`. It waits on msaview's
  `connectedDomains` contract passing the alignment's marks,
  `{ filter, encoding: { color } }`, in place of one fixed color object
  (`readConnectedDomains` in `src/ProteinView/alignmentDomains.ts`). The mark
  mechanism still lacks:
  - side-chain-only atoms: a filter mark selects whole residues
    (`residueKeyTest` in `syncResidueMarks`, `src/ProteinView/residueMarks.ts`);
    the sites layer selects Mol*'s "Sidechain with Trace" atoms
    (`ProteinBackboneAtoms` in `drawSiteSticks`). It wants an atom-set member on
    a mark, applied where `syncResidueMarks` builds the mark's `atomGroups`.
  - smallest on top: marks draw in list order; a nested site inside a larger
    domain needs an order by residue count, in `syncResidueMarks` before it
    draws, or a z member on the mark.
  - a live source: a lookup's source is fetched once per request through the
    loader (`makeVariantEffectLoader`, `src/ProteinView/variantEffectLoader.ts`,
    slots from `variantEffectAsks` in `structureModel.ts`), but the domains
    change with the MSA view; an `msa` source would read
    `connectedAlignmentDomains` as a computed, beside the loader rather than
    through it, and `LOOKUP_SOURCES` in `src/ProteinView/color/sources.ts` would
    gain its fields.
  - one key in two groups: the domains and the sites share one accession scale
    but key apart (`domainLegend` in `alignmentDomains.ts`, read by the view's
    `domainLegend`), while `markLegend` (`src/ProteinView/markLegend.ts`) gives
    every mark's entry in one flat list and a field-colored mark keys apart
    under its own title, so the color and a mark over one field would need the
    key to group entries by mark within one title.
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
  `src/vendor/jbrowse-color/categoricalSchemes.ts` until then) and a `range`
  shorter than its domain filled from the scheme.
- Ordinal deal: a value `domain` leaves out takes the next color of the row
  palette or a categorical scheme, first seen first (`dealColors`,
  `src/ProteinView/color/paint.ts`, the host's `dealRowColors`), while the
  host's color channel deals it a slot hashed from the value that avoids near
  twins (`categoricalColorScale`, `packages/core/src/ui/colors.ts`), so an
  unlisted value can take another color here than on a genome track.
- Scheme over a preset: a written `scheme` with no `range` drops the field
  preset's `range` here (`presetsUnderScheme`,
  `src/ProteinView/color/presets.ts`), while the host's `withPreset` fills the
  preset `range` under it, so the host paints the preset and its
  `categorical-scheme` notice says the default ramp; worth raising upstream.
- Constant color key: the host's display color takes `{ value, name }`, a
  constant's key entry, which the view's own `encoding.color` refuses as no
  member of a channel; a mark's constant takes it.
