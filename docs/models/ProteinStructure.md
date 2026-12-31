---
id: proteinstructure
title: ProteinStructure
---

Note: this document is automatically generated from @jbrowse/mobx-state-tree
objects in our source code.

## Links

- [Source code](https://github.com/GMOD/jbrowse-plugin-protein3d/blob/main/src/ProteinView/structureModel.ts)
- [Sessions](../sessions.md) — the snapshot a saved session holds
- [Launching](../launching.md) — the session-spec arguments
- [Snapshot schema](../../schema/ProteinView.md) — every snapshot member with
  its type and default

## Overview

One structure of a ProteinView, an entry of its `structures`: the file it loads,
the transcript it maps to and the residues lit on load

### ProteinStructure - Properties

#### property: alignmentImported

Whether `pairwiseAlignment` came from outside, pasted in the manual import or
written into a spec, rather than computed here. An imported alignment is used
exactly as given, fusion partners included.

```ts
alignmentImported: types.optional(types.boolean, false)
```

#### property: alphaFoldComplexId

AlphaFold DB's id for a predicted complex, `AF-0000000066211449`: the one an
`{ alphaFoldComplexId }` shorthand asked for. With no url the structure loader
asks AlphaFold DB for the model's file and fills in `url`, as it does for a
`uniprotId`.

```ts
alphaFoldComplexId: types.maybe(types.string)
```

#### property: assembly

What Mol* builds from the file: absent for the entry's first biological assembly
(Mol*'s default), an assembly id such as `'2'` for another, or `'deposited'` for
the deposited model, every chain the file holds. An NMR ensemble builds each
model whole whatever this says.

```ts
assembly: types.maybe(types.string)
```

#### property: connectedViewId

```ts
connectedViewId: types.maybe(types.string)
```

#### property: data

```ts
data: types.maybe(types.string)
```

#### property: feature

```ts
feature: types.frozen<SimpleFeatureSerialized | undefined>()
```

#### property: fileName

The name of the file `data` was read from, which labels the structure

```ts
fileName: types.maybe(types.string)
```

#### property: filter

Which residues are drawn, as field predicates over the residue table the color
reads too (see residueFilter): one rung of a filament is
`[{ field: 'chain', oneOf: ['A'] }]`, which a spec's `chains` lifts to, CCR5's
Δ32 allele `[{ field: 'residue', lte: 184 }]`, an AlphaFold model without its
low-confidence residues `[{ field: 'plddt', gte: 70 }]`. The rest stay loaded,
mapped and highlighted but are not drawn. Absent draws every residue.

```ts
filter: types.frozen<StructureFilter | undefined>()
```

#### property: initialResidues

The same seed named by author residue numbers, inclusive, as a paper cites a
site: `{ start: 248, end: 248 }` for p53's R248 whichever fragment the crystal
holds. Resolved through the mapped entity's numbering once the structure loads;
selects only residues numbered in range, so a fusion partner numbered apart
stays unselected.

```ts
initialResidues: types.frozen<ResidueRanges | undefined>()
```

#### property: initialSelection

Declarative seed for the persistent selection: 0-based, half-open
structure-residue ranges `{ start, end }`, one or an array of them, lit on load
as if clicked — magenta in the 3D structure, a band per run on the connected
genome view, and the ranges in the alignment.

```ts
initialSelection: types.frozen<ResidueRanges | undefined>()
```

#### property: initialTranscriptResidues

The seed named by 1-based inclusive residues of the transcript's own
translation, the numbering a UniProt feature or a domain map counts in. Resolved
through the alignment once it exists, selecting the runs of structure residues
the transcript pairs with, so it lands on the right residues of any structure
the transcript aligns to.

```ts
initialTranscriptResidues: types.frozen<ResidueRanges | undefined>()
```

#### property: mappedEntityId

mmCIF entity the transcript maps to. Chosen by alignment when the structure
loads (see chooseMappedEntity), or by the user through the chain picker.
Persisted beside `pairwiseAlignment` because that alignment is against this
entity's sequence: restoring one without the other would light chain A's
residues with chain C's alignment.

```ts
mappedEntityId: types.maybe(types.string)
```

#### property: pairwiseAlignment

Transcript row first, structure row second, each spelling its whole sequence.
Once the entities load, an imported one moves `mappedEntityId` to the chain it
spells (see entityAlignedTo); one that spells no chain is recomputed, against
the stored chain when that is a protein.

```ts
pairwiseAlignment: types.frozen<MaybePairwiseAlignment>()
```

#### property: show

Drawn in the 3D canvas, as `surface.show` is; `false` leaves it out, and
mapping, superposition and the header row carry on, so showing it again needs no
reload.

```ts
show: types.optional(types.boolean, true)
```

#### property: uniprotId

UniProt accession of the structure: the one a `{ uniprotId }` shorthand asked
for, or the one an AlphaFold url names. With no url the structure loader asks
AlphaFold DB which of the accession's models to open and fills in `url` — the
files an accession has are the API's answer, not a filename this plugin can
spell.

```ts
uniprotId: types.maybe(types.string)
```

#### property: url

```ts
url: types.maybe(types.string)
```

#### property: userProvidedTranscriptSequence

Optional so a hand-authored `structures: [{ url }]` snapshot hydrates without
this field; empty means "use the structure's own sequence".

```ts
userProvidedTranscriptSequence: types.optional(types.string, '')
```

### ProteinStructure - Volatiles

#### volatile: aligning

An alignment is running in the RPC worker. Not one state with entityChosen and
alignmentSkipped: a chain pick aligns after the entity is chosen, and a skipped
structure keeps its reason until a pick lands.

```ts
aligning: false
```

#### volatile: alignmentHoverRanges

The alignment columns a hovered feature bar covers, inclusive runs: one for
most, and a bond's two ends

```ts
alignmentHoverRanges: [] as readonly ColumnRange[]
```

#### volatile: alignmentSkipped

Why no alignment could be computed, when the structure has sequences but none
was alignable: every protein chain over the DP ceiling, or no protein chain at
all. Without it the header shows "Loading pairwise alignment" forever and the
ready signal never fires.

```ts
alignmentSkipped: undefined as string | undefined
```

#### volatile: assemblies

The biological assemblies the loaded entry lists

```ts
assemblies: new Array<StructureAssembly>()
```

#### volatile: clickedPartner

The partner chain last clicked, whose gene, which only an AlphaFold DB complex's
file names, the header offers to go to

```ts
clickedPartner: undefined as Entity | undefined
```

#### volatile: clickedStructureRanges

The persistent selection as sorted, disjoint 0-based half-open
structure-position runs, empty when nothing is selected. A click sets one; a
spec or focusResidues may set several.

```ts
clickedStructureRanges: [] as readonly ResidueRange[]
```

#### volatile: drawnResidueIds

The residues the load's representations draw, by entity

```ts
drawnResidueIds: NO_RESIDUES
```

#### volatile: entities

```ts
entities: undefined as Entity[] | undefined
```

#### volatile: entityChosen

Whether `mappedEntityId` has been chosen by alignment or checked against an
imported alignment since the entities loaded

```ts
entityChosen: false
```

#### volatile: error

Why this structure could not be shown: a failed download, an unparseable file,
an alignment that threw. Per structure rather than a view-wide banner, because
with several open "Failed to fetch" names none of them. Named `error` because
that is what reads it from outside: jb2hubs' `scripts/checkProteinLaunches.ts`
asks each structure of a live session whether it failed.

```ts
error: undefined as unknown
```

#### volatile: expandedFeatureTypes

Set of feature track types expanded to show every overlapping feature on its own
lane (collapsed types draw all features on a single row)

```ts
expandedFeatureTypes: new Set<string>()
```

#### volatile: filterResidueKeys

Mol*'s residue indices of the residues the filter passes, by Mol* structure,
once the fields it reads per residue are known; highlights and the alignment
sites keep to them

```ts
filterResidueKeys: NO_RESIDUE_KEYS
```

#### volatile: hiddenFeatureTypes

Set of feature track types that are hidden

```ts
hiddenFeatureTypes: new Set<string>()
```

#### volatile: hoverPosition

Where the hover came from: the 3D structure (or this view's alignment panel),
the connected genome view, or a connected MSA view. hoverGenomeHighlights draws
only the first, since the other two mark their own pointer on the genome.

```ts
hoverPosition: undefined as
  | {
      structureSeqPos?: number
      chain?: string
      source: 'structure' | 'genome' | 'msa'
    }
  | undefined
```

#### volatile: isMouseInAlignment

```ts
isMouseInAlignment: false
```

#### volatile: loadAttempt

Bumped by retryLoad; the loader leaves a failed load alone until it changes or
the plugin does

```ts
loadAttempt: 0
```

#### volatile: loadedAssembly

The `assembly` the current load was built with; the loader rebuilds the
structure when it differs from `assembly`.

```ts
loadedAssembly: undefined as string | undefined
```

#### volatile: loadFailed

Whether `error` is the load's, which Retry loads again, rather than an
alignment's

```ts
loadFailed: false
```

#### volatile: molstarStructures

The Mol* structures this model's load produced, one per model of the file,
captured from the loader rather than looked up by position in
`hierarchy.current.structures` — that array is ordered by load completion, so
with two structures in flight index N can be another model's geometry. Empty
until the load lands in the current plugin: a load that builds none throws.

```ts
molstarStructures: new Array<MolstarStructure>()
```

#### volatile: panelWidth

Width of the alignment panel's scrolling area, px, which a fitted alignment
divides among its columns

```ts
panelWidth: 0
```

#### volatile: partnerHover

The hovered residue of a chain other than the mapped one, such as a
heterodimer's partner, which the header names; see partnerPosition

```ts
partnerHover: undefined as PartnerResidue | undefined
```

#### volatile: pendingEntityId

The chain the user picked whose alignment is still running

```ts
pendingEntityId: undefined as string | undefined
```

#### volatile: resolvedUrl

The AlphaFold file an attempt is loading, kept as `url` only once it loads, so a
404 is asked about again rather than saved

```ts
resolvedUrl: undefined as string | undefined
```

#### volatile: seedLit

Whether the selection is a spec's seed the user has not since replaced or put
down, which is what the camera frames on load.

```ts
seedLit: false
```

#### volatile: selectedFeatureId

The uniqueId of the currently selected protein feature (for persistent
highlight)

```ts
selectedFeatureId: undefined as string | undefined
```

#### volatile: selectionTouched

Whether the user has set or cleared the selection, after which a seed that
resolves late is dropped rather than overruling them.

```ts
selectionTouched: false
```

#### volatile: siftsAttempt

Bumped by retrySifts; a failed SIFTS request stands until it changes

```ts
siftsAttempt: 0
```

#### volatile: structureConfidence

Per-entity B-factor / pLDDT keyed by label_seq_id. Drives the confidence feature
track.

```ts
structureConfidence: undefined as EntityConfidence[] | undefined
```

#### volatile: structureId

The id the `structure` color keys this structure by, which neither a reorder nor
another structure's removal changes

```ts
structureId: nextStructureId()
```

#### volatile: superposition

How the last superposition placed this structure on the view's first, undefined
for that one and while it is the only one loaded

```ts
superposition: undefined as SuperpositionOutcome | undefined
```

#### volatile: uniProtMappings

SIFTS' UniProt segments for an RCSB entry, undefined until fetched and for any
other structure. Drives the UniProt feature tracks and keeps a fusion partner's
residues out of the mapping (see `alignment`).

```ts
uniProtMappings: undefined as UniProtStructureMapping[] | undefined
```

#### volatile: uniProtMappingsError

```ts
uniProtMappingsError: undefined as unknown
```

#### volatile: variantEffects

The key of what each source the view reads asked for this structure, and the
values once they arrive, by the name of the field or lookup column that reads
the source

```ts
variantEffects: NO_VARIANT_EFFECTS
```

### ProteinStructure - Getters

#### getter: alignment

The alignment every map, highlight and the panel read: the stored one, minus any
residue SIFTS assigns to a protein fused to the transcript's (see
fusionPartnerPositions). Until SIFTS answers, without it, or for an imported
alignment, the stored alignment as is.

```ts
alignment: MaybePairwiseAlignment
```

#### getter: alignmentAwaitingSifts

An alignment computed here that SIFTS has yet to answer for, and so may still
lose a fusion partner's residues (see `alignment`)

```ts
alignmentAwaitingSifts: boolean
```

#### getter: alignmentDomains

The connected alignment's features, its color object and its marks' field
colors, whatever the view colors by; see alignmentDomains

```ts
alignmentDomains: ConnectedDomains | undefined
```

#### getter: alignmentFailure

Why no alignment is coming, which a session's values wait on: the structure
failed, its alignment was skipped, or it has loaded its entities and has no
transcript sequence to align them to

```ts
alignmentFailure: string | undefined
```

#### getter: alignmentHoverPos

```ts
alignmentHoverPos: AlignmentCol | undefined
```

#### getter: alignmentMatchSet

```ts
alignmentMatchSet: Set<number> | undefined
```

#### getter: alignmentPending

True while an alignment is running, or can still be produced but hasn't been
started (both the transcript and structure sequences are present). A standalone
structure with no connected transcript has no sequence to align against, so this
stays false — the header shows no loader rather than a perpetual "Loading
pairwise alignment".

```ts
alignmentPending: boolean
```

#### getter: alignmentQuality

Identity and coverage of the pairwise alignment, for the header readout and the
low-similarity warning. See p2s_mapper's alignmentQuality.ts.

```ts
alignmentQuality: AlignmentQuality | undefined
```

#### getter: assemblyChoices

What `assembly` may be set to, with the entry's assemblies first and the
deposited model last unless an assembly already is it. Empty for an ensemble,
which ignores `assembly`.

```ts
assemblyChoices: { value: string; label: string; checked: boolean; }[]
```

#### getter: clickAlignmentRanges

The persistent selection in alignment columns, inclusive, one range per run of
clickedStructureRanges.

```ts
clickAlignmentRanges: { start: AlignmentCol; end: AlignmentCol; }[]
```

#### getter: clickedLabelSeqIds

The selected residues as label_seq_ids, without the whole-alignment fallback
selectLabelSeqIds lights when nothing is selected: what the camera frames.

```ts
clickedLabelSeqIds: number[]
```

#### getter: clickGenomeHighlights

Genome regions to highlight in the LGV from the persistent click selection, one
per run of coding bases across every selected range.

```ts
clickGenomeHighlights: Region[]
```

#### getter: colorPlacement

Where the field the view colors by stands on this structure, when it is one
placed through the alignment; see fieldPlacement

```ts
colorPlacement: ColumnStatus | undefined
```

#### getter: columnWidth

Pixels per alignment column: the x scale every row of the panel draws with and
every pointer position is read back through. One letter's width, or under
`alignmentZoom: 'fit'` the panel's width shared among the columns, never wider
than a letter

```ts
columnWidth: number
```

#### getter: complexId

AlphaFold DB's id for a predicted complex, from the shorthand or the file url

```ts
complexId: string | undefined
```

#### getter: confidenceCells

Per-residue pLDDT of the mapped entity on alignment columns; see confidenceCells

```ts
confidenceCells: { col: number; value: number; }[]
```

#### getter: connectedView

```ts
connectedView: (ModelInstanceTypeProps<…> & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & IStateTreeNode<…>) | …
```

#### getter: coordinateMapper

All structure/transcript/alignment coordinate conversions, built once from the
alignment (see p2s_mapper's coordinates.ts). Use its typed methods to convert a
position, and its `maps` only to walk a whole map.

```ts
coordinateMapper: CoordinateMapper | undefined
```

#### getter: domainRows

The overview's "From the alignment" rows, one per accession, whatever the view
colors by

```ts
domainRows: DomainRow[]
```

#### getter: exactMatch

Whether the mapped chain spells the transcript's translation exactly. Nothing in
this repo reads it; jb2hubs' `scripts/checkProteinLaunches.ts` does, off the
live model, to assert a launch that should map as an identity did. It stays for
that.

```ts
exactMatch: boolean
```

#### getter: exonPlacement

The exon numbers placed on the mapped entity, whatever the view colors by

```ts
exonPlacement: ExonStatus
```

#### getter: filterFieldStatuses

Where each field this structure's filter reads per residue stands; see
tableFieldStatus

```ts
filterFieldStatuses: Record<string, ColumnStatus>
```

#### getter: fitsPanel

Whether the panel fits the whole alignment to its width (see the view's
alignmentZoom)

```ts
fitsPanel: boolean
```

#### getter: genomeNaming

The connected genome view's assembly naming, for comparing a genome region's
refName with the transcript's

```ts
genomeNaming: GenomeNaming
```

#### getter: genomeToTranscriptSeqMapping

```ts
genomeToTranscriptSeqMapping: { g2p: Record<number, number>; p2g: Record<number, number>; p2gCodon: Record<number, number[]>; refName: string; strand: -1 | 1; } | undefined
```

#### getter: hoverGenomeHighlights

Genome regions to highlight in the LGV from the current hover, for a hover in
this view only: the genome view and a connected MSA already mark their own
pointer there, and echoing it doubles the band.

```ts
hoverGenomeHighlights: Region[]
```

#### getter: hoverGenomeLocus

The hovered residue's codon as a 1-based locString, so the header can name where
in the genome a residue sits without a click.

```ts
hoverGenomeLocus: string | undefined
```

#### getter: hoverHighlightRanges

The current hover as 0-based half-open structure ranges: the columns of a
feature bar (alignmentHoverRanges), else the single residue under the pointer
(structureSeqHoverPos). Drives both the molstar 3D highlight and the genome
highlight.

```ts
hoverHighlightRanges: ResidueRange[]
```

#### getter: hoverLabelSeqIds

The residues the molstar 'highlight' (hover) channel should light.

```ts
hoverLabelSeqIds: number[]
```

#### getter: hoverString

The hovered residue, read out for the header, with its exon while the view
colors by exon; see hoverReadout. A partner chain's residue is read out by the
protein it belongs to; see partnerReadout

```ts
hoverString: string
```

#### getter: hydrophobicityCells

Per-residue Kyte-Doolittle hydrophobicity on alignment columns

```ts
hydrophobicityCells: { col: number; value: number; }[]
```

#### getter: hydrophobicityScale

The hydrophobicity row's color; see rowScale

```ts
hydrophobicityScale: { paint: (value: unknown) => string | undefined; key: ColorKey; } | undefined
```

#### getter: label

The structure's name in the UI: PDB id, AlphaFold accession, else file name.
Heads its row in the view header, which also carries its hover readout and marks
whose alignment panel is open.

```ts
label: string
```

#### getter: labelSeqIdIndex

molstar's label_seq_id -> 0-based structure position for the mapped entity.
Computed once per entity rather than per hover event.

```ts
labelSeqIdIndex: Map<number, number>
```

#### getter: laneHeight

What one lane of the feature tracks takes, bar and gap

```ts
laneHeight: number
```

#### getter: lettersFit

Whether a column is wide enough for its residue's letter

```ts
lettersFit: boolean
```

#### getter: loadedToMolstar

```ts
loadedToMolstar: boolean
```

#### getter: loaderStatuses

Each loader request's standing and its values placed on the mapped entity, by
the name of what reads it; see variantEffectStatus

```ts
loaderStatuses: { [k: string]: VariantEffectStatus; }
```

#### getter: loading

Still changing what it shows: not yet in Mol*, aligning, or waiting on the SIFTS
answer that unmaps a fusion partner and places UniProt tracks.

```ts
loading: boolean
```

#### getter: loadingMessage

Which of those steps is running, named for the overlay on the canvas. A
structure fetch, a parse, an alignment and a SIFTS lookup run for seconds behind
what would otherwise be an empty grey rectangle.

```ts
loadingMessage: string | undefined
```

#### getter: mappedEntity

The entity that maps to the transcript: the chosen one when `mappedEntityId` is
set, else the first protein chain, so a standalone structure with no transcript
still has a chain to read hovers from.

```ts
mappedEntity: Entity | undefined
```

#### getter: mappedStructureSeq

```ts
mappedStructureSeq: string | undefined
```

#### getter: molstarModelIds

Ids of every Mol* model the load produced, all of an ensemble's models included;
see interactionPosition.

```ts
molstarModelIds: string[]
```

#### getter: molstarStructure

The load's first model, which stands for the whole load where Mol* takes one
structure: framing, focus, and removal, which goes by the trajectory and so
takes every model with it.

```ts
molstarStructure: Structure | undefined
```

#### getter: omittedFeatureTypes

The feature types left undrawn: the ones hidden by hand, and the minor ones
unless every track is shown.

```ts
omittedFeatureTypes: Set<string>
```

#### getter: panelAlignment

The columns the sequence panel draws: the transcript alignment, or for a
structure with no transcript its mapped protein chain against itself, so the
chain's sequence, ruler and tracks still show. Only the panel reads it; whatever
means the transcript reads `alignment`.

```ts
panelAlignment: MaybePairwiseAlignment
```

#### getter: panelMapper

The panel's column conversions: `coordinateMapper` whenever there is a
transcript alignment

```ts
panelMapper: CoordinateMapper | undefined
```

#### getter: pdbId

The RCSB entry id, for a structure loaded from the PDB archive

```ts
pdbId: string | undefined
```

#### getter: placedValues

What the view's placed-value field colors this structure's residues by

```ts
placedValues: ColumnValues<string | number> | undefined
```

#### getter: plddtMissing

Why a pLDDT color shows no confidence on an experimental entry. Mol*'s theme
takes an entry as experimental only by a field RCSB's files leave out, so it
paints a crystal's B-factors as pLDDT bands; the load reads the method and keeps
no confidence for one

```ts
plddtMissing: "This structure is experimental and has no pLDDT, so the pLDDT color shows no confidence on it" | undefined
```

#### getter: plddtScale

The pLDDT row's color; see rowScale

```ts
plddtScale: { paint: (value: unknown) => string | undefined; key: ColorKey; } | undefined
```

#### getter: readColumns

The lookup columns the view reads of this structure's residues: the color's,
each one this structure's filter tests, and each one a filter mark drawn on it
tests or colors by

```ts
readColumns: LookupColumn[]
```

#### getter: report

What this structure resolved to, as data a script reads instead of the header;
see structureReport

```ts
report: {…}
```

#### getter: residueExons

Each 0-based transcript residue's exon, through its codon

```ts
residueExons: ReadonlyMap<number, ResidueExon>
```

#### getter: residueMapping

What the locate methods read: the mapped entity, its alignment to the
transcript, and the transcript's genome mapping

```ts
residueMapping: ResidueMapping
```

#### getter: residueSites

The residues of every model the load produced, which values keyed by site are
placed on; undefined until it lands

```ts
residueSites: ResidueSites | undefined
```

#### getter: residueTable

What the fields this structure's filter reads per residue read beside the
structure, undefined while it reads none or one is on its way

```ts
residueTable: ResidueTable | undefined
```

#### getter: retryTarget

What the header's Retry asks again for: the structure after a failed load, else
SIFTS after a failed request when no other error shows

```ts
retryTarget: "load" | "sifts" | undefined
```

#### getter: seededSelection

Whether a spec declares a selection. An empty array declares none.

```ts
seededSelection: boolean
```

#### getter: selectLabelSeqIds

The residues the molstar 'select' channel should light, as label_seq_ids: a
clicked/declarative domain range takes priority, else the whole
alignment-covered set when showHighlight is on, else nothing. A seed skips the
residues a labelled session highlight draws.

```ts
selectLabelSeqIds: number[]
```

#### getter: sessionHighlightMarks

The session's highlights on the mapped entity, each with the residues its genome
region codes for; see sessionHighlights

```ts
sessionHighlightMarks: ResidueMark[]
```

#### getter: status

What went wrong with this structure, for the line beside its label in the
header: a failed load, a structure with no chain the transcript can be aligned
to, or a color field that leaves it grey. One line per structure, rather than a
view-wide banner that names neither which structure nor what it was doing. Its
severity says whether something failed, a load or a fetch, or the line only
notes a fact.

```ts
status: StructureStatus | undefined
```

#### getter: statusMessage

```ts
statusMessage: string | undefined
```

#### getter: structureSeqHoverPos

```ts
structureSeqHoverPos: number | undefined
```

#### getter: transcriptExons

The transcript's exons, numbered as the gene's are when the feature names its
exons or UTRs; see transcriptExons

```ts
transcriptExons: TranscriptExons | undefined
```

#### getter: transcriptPositions

Each mapped residue's 1-based position on the transcript's protein, placed on
the mapped entity, which a filter and a mark read whatever the view colors by

```ts
transcriptPositions: ResidueValuesStatus
```

#### getter: uniProtEntry

The UniProt entry the feature tracks annotate and how its positions land on this
structure's residues; see structureUniProt.

```ts
uniProtEntry: StructureUniProt
```

#### getter: variantEffectAsks

What this structure can ask each source the view reads for, by the name of the
lookup column that reads it, empty while the view colors by none and its filter
tests none. ClinVar reads the genome on the connected view's assembly.

```ts
variantEffectAsks: Record<string, VariantEffectAsk>
```

#### getter: variantEffectsPending

Whether the values the view's color or this structure's filter read are still on
their way: the view's ready marker waits for them (showLoading.ts), a
structure's `loading` does not

```ts
variantEffectsPending: boolean
```

#### getter: variantEffectStatuses

Each request the view reads, the loader's and each `msa` lookup column's, read
live off the connected alignment (msaColumnStatus), by the name of what reads it

```ts
variantEffectStatuses: Record<string, VariantEffectStatus>
```

### ProteinStructure - Methods

#### method: fieldPlacement

Where a field placed on the residues stands, whatever reads it: an exon, a
transcript position or a lookup column, each waiting for its values and then
holding them or saying why it has none. All are placed on the mapped entity
through the alignment but the values a session keys by site, which name residues
of any chain. Undefined for any other field.

```ts
fieldPlacement: (name: string) => ColumnStatus | undefined
```

#### method: interactionPosition

The 0-based position a Mol* hover or click names on this structure, or undefined
when it landed on another structure of the view, on a chain other than the
mapped one, or on a residue the entity lacks. The position comes from the
entity's own label_seq_ids rather than `- 1`, so a PDB numbered from its author
residues maps to the right residue.

```ts
interactionPosition: (info: MolstarLocationInfo) => number | undefined
```

#### method: locateGenomeRegion

Each transcript residue whose codon overlaps a 0-based half-open genome region,
in transcript order, with its structure residue where the structure holds one,
or undefined while the structure is loading. The refName may be any alias the
connected genome view's assembly knows.

```ts
locateGenomeRegion: ({ refName, start, end, }: { refName: string; start: number; end: number; }) => ResidueLocation[] | undefined
```

#### method: locateResidues

Each residue a selection target names, in the structure's, the transcript's and
the genome's numberings: `{ residues: { start: 248, end: 248 } }` names it as a
paper does. Undefined while the structure is loading, since its chain, alignment
and fusion unmapping can still change the answer.

```ts
locateResidues: (target: SelectionTarget) => ResidueLocation[] | undefined
```

#### method: markTable

What a filter mark reads on this structure: the residue table over its fields,
its color field's and this structure's filter's, once each is known, or why a
field its filter tests cannot be read, which draws the mark nothing here. A
field empty as a matter of course, such as an alignment's sites where it shows
none, is no failure: the mark names it in `quietFields` and draws what passes.

```ts
markTable: (mark: FilterMark) => MarkTable
```

#### method: partnerPosition

The residue a Mol* hover or click names on a chain of this structure other than
the mapped one, such as a heterodimer's partner, or undefined when it landed on
the mapped chain, another structure, or no polymer. A homodimer's copies are one
entity, so they map instead.

```ts
partnerPosition: (info: MolstarLocationInfo) => PartnerResidue | undefined
```

#### method: predicateStatus

tableFieldStatus of the field a filter's predicate tests. `valid: false` passes
the residues of a column that says each has no value (saysNoValue), so there it
is no failure.

```ts
predicateStatus: ({ field, valid, }: Pick<FieldPredicate<string>, "field" | "valid">) => [string, ColumnStatus]
```

#### method: residueInserted

Whether the residue at a 0-based position carries an insertion code, as 100A
does, which the ruler leaves unlabelled.

```ts
residueInserted: (pos: number) => boolean
```

#### method: residueLabel

The residue's number with its insertion code, "100A" where an antibody's Kabat
numbering calls three residues 100; plain "248" for most.

```ts
residueLabel: (pos: number) => string
```

#### method: residueNumber

What the mapped entity's residue at a 0-based position is called: its author
number where the file has one (R248 of p53 in 1TUP, where the position is 154),
so the ruler and hover read like the literature.

```ts
residueNumber: (pos: number) => number
```

#### method: resolveSelection

The position runs a selection target names on this structure, or undefined until
the structure has what resolving it needs: the mapped entity for author numbers,
the settled alignment for transcript residues. Before the entity is chosen or
checked, mappedEntity may be entities[0] or a stored id, which in 1TUP is a DNA
strand; for a fusion the alignment also waits on SIFTS.

```ts
resolveSelection: ({ positions, residues, transcriptResidues, }: SelectionTarget) => ResidueRange[] | undefined
```

#### method: structureRangesToGenomeHighlight

The genome regions structure-residue ranges cover, one per stretch of contiguous
coding bases.

```ts
structureRangesToGenomeHighlight: (ranges: readonly ResidueRange[]) => Region[]
```

#### method: tableFieldStatus

Where a field of the residue table stands for a filter that reads it per
residue, with the values a placed field puts on the mapped entity
(fieldPlacement), each failing closed with its `reason` once its values are
ruled out. pLDDT waits for the load and fails closed on an experimental
structure, and mappedChain waits for the mapped chain. A field of the residue
itself waits only for the structure.

```ts
tableFieldStatus: (name: string) => ColumnStatus
```

#### method: tableOf

The residue table over fields whose statuses are known

```ts
tableOf: (statuses: readonly (readonly [string, ColumnStatus])[]) => { entityId: string; confidence: boolean; structureId: string; placed: { [k: string]: ColumnValues<…> | undefined; }; }
```

#### method: withResidueExon

A located residue with its exon, numbered as the exon color is

```ts
withResidueExon: (location: ResidueLocation | undefined) => ResidueLocation | undefined
```

### ProteinStructure - Actions

#### action: applyChosenEntity

```ts
applyChosenEntity: (entityId: string, alignment: PairwiseAlignment) => void
```

#### action: applyEntitySelection

Take the chain `chooseMappedEntity` picked, or say why there is none: no protein
chain, or every one over the DP ceiling. Without a reason the header loads
forever.

```ts
applyEntitySelection: (selection: EntitySelection | undefined) => void
```

#### action: applyRealignment

```ts
applyRealignment: (realigned: ScoredAlignment | undefined) => void
```

#### action: applySeed

Lights a resolved seed, unless the user got to the selection first.

```ts
applySeed: (ranges: readonly ResidueRange[]) => void
```

#### action: chooseEntity

The user's override of which chain the transcript maps to. The alignment is
recomputed against that entity's sequence, and every highlight that derived from
the old one is dropped, since its positions meant residues of another chain.

```ts
chooseEntity: (entityId: string) => void
```

#### action: clearMolstarStructures

Drops the handles, which belong to the plugin the structure was unloaded from,
so the loader loads it again.

```ts
clearMolstarStructures: () => void
```

#### action: clickAlignmentPosition

A gap puts the whole view's selection down, as Mol*'s background does.

```ts
clickAlignmentPosition: (alignmentPos: number) => void
```

#### action: focusResidues

Select residues and bring them into view: the camera frames them, as it does a
spec's seed, and the connected genome view moves to them, as it does on a click.
Every other structure's selection goes down, as with a click in Mol*. For
whatever drives the view from outside, an agent saying "show me R248" among
them.

Waits until the view has settled, as the seed's framing does: the transcript's
entity chosen, the alignment made and, with several structures, superposition
done, so neither the numbering nor the camera is read before it means anything.
Rejects if that takes longer than `timeout` ms, or at once if the structure
failed. A target naming no residue of the structure selects nothing and leaves
the camera where it is.

```ts
focusResidues: (target: SelectionTarget, { timeout }?: any) => Promise<ResidueRange[]>
```

#### action: hideFeatureType

```ts
hideFeatureType: (type: string) => void
```

#### action: hoverAlignmentPosition

```ts
hoverAlignmentPosition: (alignmentPos: number) => void
```

#### action: importAlignment

A user's own alignment, which no answer still running in the worker may replace.
One spelling another chain switches to it as a pick would, so the old chain's
selection does not land on the new chain's residues.

```ts
importAlignment: (alignment: PairwiseAlignment) => void
```

#### action: leaveAlignment

```ts
leaveAlignment: () => void
```

#### action: resizeTracks

```ts
resizeTracks: (distance: number) => void
```

#### action: retryLoad

```ts
retryLoad: () => void
```

#### action: retrySifts

```ts
retrySifts: () => void
```

#### action: runAlignment

Applies an identical sequence's free alignment at once, superseding whatever is
still running, and sends any other to the worker.

```ts
runAlignment: <M extends AlignmentMethod>({ identical, name, args, inPlace, apply, fail, pendingEntityId, }: AlignmentRun<M>) => void
```

#### action: selectResidues

A click in the alignment panel: one selection for the whole view, as a click in
Mol* is, so every other structure's selection goes down.

```ts
selectResidues: (ranges: readonly ResidueRange[]) => void
```

#### action: setAlignment

```ts
setAlignment: (r?: PairwiseAlignment | undefined, imported?: any) => void
```

#### action: setAlignmentHoverRanges

```ts
setAlignmentHoverRanges: (ranges: readonly ColumnRange[]) => void
```

#### action: setAssembly

Rebuilds the structure from another assembly or the deposited model. The
default, the first assembly, is stored as absent.

```ts
setAssembly: (assembly: string) => void
```

#### action: setClickedPartner

Records which partner chain a Mol* click landed on, or none

```ts
setClickedPartner: (info?: MolstarLocationInfo | undefined) => void
```

#### action: setClickedStructureRanges

```ts
setClickedStructureRanges: (ranges: readonly ResidueRange[]) => void
```

#### action: setConnectedHoveredPosition

Records a hover from the connected genome view or alignment. Drives the 3D
structure and feature-track highlight, but is excluded from
hoverGenomeHighlights: that view already marks its own pointer.

The genome view publishes a new hover on every mouse move, many per base, so an
unchanged residue writes nothing: each write re-renders the header and every
consumer of hoverGenomeHighlights.

```ts
setConnectedHoveredPosition: (structureSeqPos?: number | undefined, source?: "genome" | "msa") => void
```

#### action: setError

```ts
setError: (error: unknown) => void
```

#### action: setHoveredPosition

```ts
setHoveredPosition: (arg?: { structureSeqPos?: number | undefined; chain?: string | undefined; } | undefined) => void
```

#### action: setLoadError

```ts
setLoadError: (error: unknown) => void
```

#### action: setMappedEntityId

```ts
setMappedEntityId: (id?: string | undefined) => void
```

#### action: setPanelWidth

```ts
setPanelWidth: (width: number) => void
```

#### action: setPartnerHover

Records a Mol* hover that landed on a partner chain of this structure, or clears
it; unchanged residues write nothing, as setHoveredPosition

```ts
setPartnerHover: (info?: MolstarLocationInfo | undefined) => void
```

#### action: setResolvedUrl

```ts
setResolvedUrl: (url: string | undefined) => void
```

#### action: setSelectedFeatureId

```ts
setSelectedFeatureId: (uniqueId?: string | undefined) => void
```

#### action: setShow

```ts
setShow: (show: boolean) => void
```

#### action: setSuperposition

```ts
setSuperposition: (outcome: SuperpositionOutcome | undefined) => void
```

#### action: settleAlignment

Clear the running flag and take the answer in one action, so no reaction sees
the structure settled on the alignment it replaces.

```ts
settleAlignment: (apply: () => void) => void
```

#### action: setUrl

The file the accession's structure lives in, once the loader has asked AlphaFold
DB for it. Stored, so a saved session reopens the same model.

```ts
setUrl: (url: string) => void
```

#### action: showAllFeatureTypes

```ts
showAllFeatureTypes: () => void
```

#### action: switchEntity

```ts
switchEntity: (entityId: string) => void
```

#### action: toggleDomainRow

A click on an overview row from the alignment: selects every residue of the
row's accession, a site's scattered ones included, or puts the selection down
when the row already holds it.

```ts
toggleDomainRow: (row: DomainRow) => void
```

#### action: toggleFeatureTypeExpanded

```ts
toggleFeatureTypeExpanded: (type: string) => void
```
