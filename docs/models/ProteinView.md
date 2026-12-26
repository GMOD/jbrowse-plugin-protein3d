---
id: proteinview
title: ProteinView
---

Note: this document is automatically generated from @jbrowse/mobx-state-tree
objects in our source code.

## Links

- [Source code](https://github.com/GMOD/jbrowse-plugin-protein3d/blob/main/src/ProteinView/model.ts)
- [Sessions](../sessions.md) — the snapshot a saved session holds
- [Launching](../launching.md) — the session-spec arguments
- [Snapshot schema](../../schema/ProteinView.md) — every snapshot member with
  its type and default

## Overview

A Mol* view of one or more structures, each mapped to a transcript, linked to a
LinearGenomeView residue to codon

### ProteinView - Properties

#### property: alignmentAlgorithm

the algorithm that aligns the connected transcript's protein to each structure's
sequence

```ts
alignmentAlgorithm: types.optional(
    types.enumeration<AlignmentAlgorithm>(
      'AlignmentAlgorithm',
      ALIGNMENT_ALGORITHM_VALUES,
    ),
    DEFAULT_ALIGNMENT_ALGORITHM,
  )
```

#### property: alignmentStructureIndex

which structure's alignment panel is open; unset opens the seeded structure,
else the first

```ts
alignmentStructureIndex: types.maybe(types.number)
```

#### property: alignmentZoom

how the alignment panel spends its width: `residues` draws a letter per column
and scrolls, `fit` shares the panel's width among every column so the whole
protein shows, its letters dropped once a column is narrower than one

```ts
alignmentZoom: types.optional(
    types.enumeration(['residues', 'fit']),
    'residues',
  )
```

#### property: autoScrollAlignment

scroll the alignment panel to the position hovered in the genome view or the
structure

```ts
autoScrollAlignment: false
```

#### property: camera

a fixed camera (see SavedCamera) that load and Reset Zoom both restore, in place
of framing the whole scene or the labelled highlights

```ts
camera: types.frozen<SavedCamera | undefined>()
```

#### property: compactTracks

render the feature/residue tracks at reduced height

```ts
compactTracks: true
```

#### property: distances

dashed distances drawn between two sites of a structure, each labelled in
angstroms (see DistanceMeasurement); `structure` is the index into `structures`,
the first by default

```ts
distances: types.frozen<DistanceMeasurement[] | undefined>()
```

#### property: encoding

the channels every loaded structure is drawn by: `color`, the host's color
channel over a protein field (see PROTEIN_FIELDS) or a lookup column; no color
is Mol*'s default

```ts
encoding: types.optional(types.frozen<{ color?: ColorChannel }>(), {})
```

#### property: height

height of the view, px

```ts
height: types.optional(types.number, 650)
```

#### property: id

id of the view, generated when a snapshot leaves it out

```ts
id: ElementId
```

#### property: loadNotices

what a saved session lost on load, one line each for the banner; never saved

```ts
loadNotices: types.frozen<readonly string[]>([])
```

#### property: marks

sites, or the residues a filter passes, drawn on their own as spheres, sticks, a
cartoon or text (see ResidueMark): a partner's residue, a ligand, a pocket, a
partner protein, every pathogenic residue

```ts
marks: types.frozen<ResidueMark[] | undefined>()
```

#### property: occlusion

ambient occlusion, darkening crevices and folds, a part (see applyFigureStyle)

```ts
occlusion: types.frozen<FigurePart | undefined>()
```

#### property: showAlignment

show the alignment panel of transcript and structure sequences under the 3D view

```ts
showAlignment: true
```

#### property: showAllFeatureTracks

also draw the feature types in MINOR_FEATURE_TYPES and the hydrophobicity track

```ts
showAllFeatureTracks: false
```

#### property: showControls

show Mol*'s own controls in the 3D view

```ts
showControls: false
```

#### property: showHighlight

shade the residues aligned to the connected transcript, in 3D and in the
alignment panel

```ts
showHighlight: false
```

#### property: showProteinTracks

show the feature tracks under the alignment, such as UniProt's domains and sites

```ts
showProteinTracks: true
```

#### property: silhouettes

silhouettes around every object, a part (see FigurePart, applyFigureStyle)

```ts
silhouettes: types.frozen<FigurePart | undefined>()
```

#### property: structures

the structures the view shows, each with the transcript feature it connects to
and their pairwise alignment

```ts
structures: types.array(Structure)
```

#### property: superposeOn

the residues every fit of two chains of the transcript's protein is made on (see
SuperposeOn), in place of the rigid core of all their pairs; absent fits on that
core. A structure with too few pairs there is placed as with no region, and says
so in a notice

```ts
superposeOn: types.frozen<SuperposeOn | undefined>()
```

#### property: surface

a translucent molecular surface over each structure's polymer (see
ProteinSurface), colored as the cartoon is; absent draws none

```ts
surface: types.frozen<ProteinSurface | undefined>()
```

#### property: trackHeight

px height of one feature-track row once the tracks' resize handle has been
dragged; unset, `compactTracks` decides

```ts
trackHeight: types.maybe(types.number)
```

#### property: transform

the lookup steps that join a genome track's features or a session's values to
each residue, as columns a channel reads

```ts
transform: types.optional(types.frozen<readonly LookupStep[]>(), [])
```

#### property: type

the view type

```ts
type: types.literal('ProteinView')
```

#### property: zoomToBaseLevel

a residue click zooms the connected genome view to the codon, where off it only
centers the view there

```ts
zoomToBaseLevel: true
```

### ProteinView - Volatiles

#### volatile: cameraRequests

counts applyFigure's cameras, so asking again for the one in place turns the
view back to it

```ts
cameraRequests: 0
```

#### volatile: dealtStructureIds

the ids of the structures the `structure` color has dealt a color, first seen
first and kept after a structure leaves, so neither a reorder nor a removal
recolors the rest

```ts
dealtStructureIds: NO_STRUCTURE_IDS
```

#### volatile: dismissedFigureNotices

the figure notices dismissed since marks or distances last changed

```ts
dismissedFigureNotices: new Array<string>()
```

#### volatile: error

the view cannot draw at all: Mol* failed to start

```ts
error: undefined as unknown
```

#### volatile: figureNotices

the marks and distances that draw nothing on their loaded structure, one line
each, as the last sync of each kind found them

```ts
figureNotices: noFigureNotices()
```

#### volatile: markColorKeys

the keys of the filter marks colored by a field, as the last sync of the marks
resolved them

```ts
markColorKeys: NO_MARK_KEYS
```

#### volatile: molstarBusy

Mol* is running a task it reports or has renderables left to commit, as its
toast over the canvas says; the ready marker waits for it

```ts
molstarBusy: false
```

#### volatile: molstarPluginContext

```ts
molstarPluginContext: undefined as PluginContext | undefined
```

#### volatile: notices

failures worth reporting that leave the view working, such as a superposition, a
recolor or a navigation; the banner lists them and the ready marker does not
wait on them

```ts
notices: [] as unknown[]
```

#### volatile: paintedColor

what the last recolor painted, which the key shows

```ts
paintedColor: noPaintedColor()
```

#### volatile: paintsPending

drawings queued or in flight, a color, a highlight or a distance; the ready
marker waits for zero (see drawInView)

```ts
paintsPending: 0
```

#### volatile: superposedKeys

the loads the last superposition covered, see makeStructureSuperposer

```ts
superposedKeys: [] as readonly SuperpositionKey[]
```

#### volatile: superposing

a superposition is under way in the current plugin

```ts
superposing: false
```

### ProteinView - Getters

#### getter: alignmentSitesToggle

The color menu's checkbox for the mark that draws the alignment's sites as side
chains, offered while the view holds it or colors by the alignment's domains;
unchecked, it is disabled while a step of the session's own gives
`alignmentSite`, which the mark would draw instead, and checked it always takes
the mark away

```ts
alignmentSitesToggle: { checked: boolean; disabled?: undefined; } | { checked: boolean; disabled: string; } | undefined
```

#### getter: alignmentStructure

The one structure whose alignment panel is open.

```ts
alignmentStructure: ModelInstanceTypeProps<…> & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & IStateTreeNode<…>
```

#### getter: behaviorToggles

Toggles that change what a click or a highlight does rather than what the panel
looks like. Offered beside the display ones, not remembered: see storedSettings.

```ts
behaviorToggles: { label: "Shade aligned residues (3D and panel)" | "Zoom to base level on click"; checked: boolean; toggle: () => void; }[]
```

#### getter: colorKey

The key of what the structures were last painted by, with its no-value row while
a shown structure draws a residue of the mapped entity the field placed no value
on; undefined for Mol*'s default and a constant, and once no structure is drawn
or loading

```ts
colorKey: ColorKey | undefined
```

#### getter: colorPresets

The presets the color reads under: each protein field's, the exons' numbering,
and each lookup column's, titled by the track it reads or in the colors the
connected alignment deals the field it reads

```ts
colorPresets: Readonly<Record<string, FieldPreset<ColorScaleName>>>
```

#### getter: colorSetting

The view's color setting, its channel and the lookups it reads

```ts
colorSetting: ColorSetting
```

#### getter: dealtExons

The exons the `exon` color deals and its key counts, of whichever structure's
transcript has the most

```ts
dealtExons: TranscriptExons
```

#### getter: displayToggles

What the header's Tune menu offers: the layout choices, remembered for views
opened later. The view menu carries actions instead, so a reader looking for a
toggle has one place to look. A toggle is disabled while a setting it requires
is off, when it would change nothing on screen, and a panel toggle while the
view has no panel to draw (see noPanelReason).

```ts
displayToggles: ({…} | { key: "alignmentZoom"; label: string; checked: boolean; disabled: boolean; toggle: () => void; })[]
```

#### getter: exonNumbers

The exon numbers the `exon` color deals, `1` on

```ts
exonNumbers: string[]
```

#### getter: loadingMessages

What each still-settling structure is doing, for the canvas overlay. Each line
carries its structure's path as an id: two copies of one entry say the same
thing, and keying the overlay on the text alone made React complain about
duplicate keys — which the e2e's console gate reads as a failure, rightly.

```ts
loadingMessages: { id: string; message: string; }[]
```

#### getter: markKey

The key entries of the marks that name their color with `legend`

```ts
markKey: ColorKeyEntry[]
```

#### getter: noPanelReason

Why the view can draw no sequence panel, once every structure has loaded or
failed and none has a transcript or a protein chain of its own to draw; one with
either can open its panel from its header row.

```ts
noPanelReason: "No structure in this view has a chain to show" | "The sequence panel draws protein chains, and the chain shown is DNA or RNA" | undefined
```

#### getter: readBesideColor

The fields the view's structure filters and marks read

```ts
readBesideColor: unknown[]
```

#### getter: report

What the view resolved, as plain data: whether it is still loading, what failed,
the notices its banner lists, and each structure's report. The header shows the
same things to a reader.

```ts
report: { loading: boolean; error: string | undefined; notices: string[]; structures: {…}[]; }
```

#### getter: settled

Every structure loaded, aligned and, with several, superposed.

```ts
settled: boolean
```

#### getter: showLoading

JBrowse's per-view readiness hook, see showLoading.ts

```ts
showLoading: boolean
```

#### getter: shownNotices

The banner's lines: the notices added, then the figure notices not dismissed.

```ts
shownNotices: unknown[]
```

#### getter: stepsKeptBesideColor

The steps the color menu keeps under whatever color it picks; see
keptBesideColor

```ts
stepsKeptBesideColor: LookupStep[]
```

#### getter: superposedCount

```ts
superposedCount: number
```

#### getter: tracksCompact

Whether the track lanes are drawn compact, read from their height because a drag
on the resize handle overrides `compactTracks`.

```ts
tracksCompact: boolean
```

### ProteinView - Methods

#### method: currentCamera

The camera on screen as a SavedCamera, for
`applyFigure({ camera: view.currentCamera() })` to keep a view a person
arranged. Read once a move has landed: Mol* animates one.

```ts
currentCamera: () => SavedCamera
```

#### method: filterMarksOn

The filter marks that draw on `structure`: those naming it, and those naming no
structure

```ts
filterMarksOn: (structure: unknown) => readonly FilterMark[]
```

#### method: indexOfStructure

The index a mark, a distance or a row of values names `structure` by

```ts
indexOfStructure: (structure: unknown) => number
```

#### method: launchSpec

The session spec that re-opens this view, `{ views: [entry] }`, and `lost`, a
line for each thing the view has that the spec does not carry. Structures go by
their source, the transcript by the `transcriptId` a re-launch finds it by on
the connected genome view, else spelled out, and the settings and figure where
they differ from the defaults; see docs/launching.md

```ts
launchSpec: () => Promise<{ spec: { views: ProteinViewLaunchEntry[]; }; lost: string[]; }>
```

#### method: locateGenomeRegion

Each structure's residues under a 0-based half-open genome region; see the
structure's locateGenomeRegion

```ts
locateGenomeRegion: (region: { refName: string; start: number; end: number; }) => { label: string; residues: ResidueLocation[] | undefined; }[]
```

#### method: offersChainPicker

Whether a structure's header row carries the mapped-chain picker. With the
alignment panel hidden every row does, since no row is the open one and the
picker is the way out of a wrongly mapped chain.

```ts
offersChainPicker: (structure: ModelInstanceTypeProps<…> & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & IStateTreeNode<…>) => boolean
```

### ProteinView - Actions

#### action: addNotice

```ts
addNotice: (notice: unknown) => void
```

#### action: addStructure

Adds a structure at runtime (e.g. the Add-structure dialog). Takes the full
declarative spec so a dialog-added structure is a first-class citizen, identical
to one hydrated from a launch snapshot: its `chains` and `filter` are checked as
a snapshot's are, a filter field naming a source adds its lookup to `transform`,
and a structure that does not read is refused whole.

```ts
addStructure: (structure: ProteinStructureSpec) => void
```

#### action: applyFigure

Sets the figure properties `change` names, checked as a snapshot's are, and
leaves the rest; a key given as undefined clears it. Refuses the whole change,
with every reason, if any of it does not read. A mark that reads a field naming
a source adds its lookup to `transform`, as the color's field does.

```ts
applyFigure: (change: ProteinFigure) => void
```

#### action: chooseColor

What a menu or dialog sets the color through: a setting the view refuses goes to
the session's notifications, naming the reason.

```ts
chooseColor: (color: unknown) => void
```

#### action: clearSelection

Puts every structure's persistent selection down. The Mol* selection is derived
from it, so clearing the range clears the magenta.

```ts
clearSelection: () => void
```

#### action: countPaint

```ts
countPaint: (delta: number) => void
```

#### action: dealStructureIds

```ts
dealStructureIds: (ids: readonly string[]) => void
```

#### action: dismissNotice

```ts
dismissNotice: (notice: unknown) => void
```

#### action: openAlignmentOf

```ts
openAlignmentOf: (structure: ModelInstanceTypeProps<…> & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & IStateTreeNode<…>) => void
```

#### action: removeStructure

Takes a structure out of the view, and the loader takes what it drew out of
Mol*. The superposed keys reset so the remaining structures are re-aligned
against a pivot that still exists, and every derived highlight follows the
structures array, so nothing is left pointing at a removed model.

```ts
removeStructure: (structure: ModelInstanceTypeProps<…> & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & {…} & IStateTreeNode<…>) => void
```

#### action: resizeTracks

Every lane of every feature track grows by the same px, so the track area scales
in proportion.

```ts
resizeTracks: (distance: number) => void
```

#### action: setAlignmentZoom

```ts
setAlignmentZoom: (zoom: AlignmentZoom) => void
```

#### action: setColor

The view's color as `{ encoding: { color }, transform }`, or a color channel
alone. Throws on a setting it cannot paint.

```ts
setColor: (color: unknown) => void
```

#### action: setError

```ts
setError: (e: unknown) => void
```

#### action: setFigureNotices

```ts
setFigureNotices: (kind: FigureNoticeKind, notices: readonly string[]) => void
```

#### action: setHeight

```ts
setHeight: (n: number) => void
```

#### action: setMarkColorKeys

```ts
setMarkColorKeys: (keys: readonly MarkColorKey[]) => void
```

#### action: setMolstarBusy

```ts
setMolstarBusy: (busy: boolean) => void
```

#### action: setMolstarPluginContext

```ts
setMolstarPluginContext: (p?: PluginContext | undefined) => void
```

#### action: setPaintedColor

```ts
setPaintedColor: (color: PaintedColor | undefined) => void
```

#### action: setSuperposeOn

Fits every same-protein superposition on `superposeOn`'s residues, or with
undefined on each pair's rigid core, and superposes again; throws, naming every
reason, on a region that does not read.

```ts
setSuperposeOn: (superposeOn: SuperposeOn | undefined) => void
```

#### action: toggleAlignmentFit

The Tune menu's fit toggle, remembered for views opened later as the other panel
toggles are

```ts
toggleAlignmentFit: () => void
```

#### action: toggleAlignmentSites

Adds the mark that draws the alignment's sites as side chains, or takes it away

```ts
toggleAlignmentSites: () => void
```

#### action: toggleBehavior

The same for a toggle that changes behavior, which stays with this view rather
than following the reader to the next one.

```ts
toggleBehavior: (key: "showHighlight" | "zoomToBaseLevel") => void
```

#### action: toggleSetting

A menu toggle, remembered for views opened later. Only a toggle persists: a
spec's value is not the reader's preference.

```ts
toggleSetting: (key: "autoScrollAlignment" | "compactTracks" | "showAlignment" | "showAllFeatureTracks" | "showControls" | "showProteinTracks") => void
```
