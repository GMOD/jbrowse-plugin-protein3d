# Sessions: saved views and reproducible figures

A session is the whole of a view, saved as properties. A saved session restores
a ProteinView as it was, and the same properties can fix a figure so a capture
or a shared link opens on the same picture every time.

- [Saved views](#saved-views): the snapshot shape, shorthands, chain choice
- [Figures](#figures): camera, surface, marks and distances
- [Upgrading from 3.0](#upgrading-from-30): what a 3.0 session's
  `alignmentDomain` color lifts to
- [Upgrading from 2.x](#upgrading-from-2x): what a 2.x session's spelling lifts
  to

## Saved views

A full session snapshot restores a ProteinView directly from its own model
properties, with none of the resolution a [session spec](launching.md) does.

- **In:** a deflated `session=` URL, a `defaultSession` or a saved session file
- **Out:** the view as saved, with every setting it names
- **Emitted by:** the gene-explorer (`react-msaview/website`) and `jb2hubs` apps

### Settings sit flat on the view

- ProteinView takes every setting directly on the view object and never had an
  `init` key.
- JBrowse 5 asks the same of every view type and warns about a snapshot that
  nests settings under `init`, the JBrowse 4 spelling, so keep the genome view's
  settings flat too.

```jsonc
{
  "type": "ProteinView",
  "height": 500,
  "zoomToBaseLevel": false,
  "structures": [
    {
      "url": "https://alphafold.ebi.ac.uk/files/AF-P04637-F1-model_v6.cif",
      "connectedViewId": "lgv-1", // links to a LinearGenomeView by id
      "feature": {
        /* serialized transcript, see launching.md "Feature shape" */
      },
      "userProvidedTranscriptSequence": "MEEP…", // optional; '' = use structure's own
      "initialSelection": { "start": 338, "end": 350 }, // optional pre-lit domain
    },
  ],
}
```

- Cross-view wiring is by declared id (`connectedViewId`) and a shared
  `feature`, so no imperative wiring code is needed.
- An MsaView connected to the same genome view links to the structure with no id
  of its own: a hover in either lights the other through the codon it maps to.
- `src/ProteinView/proteinViewSpec.ts` holds the typed spec and its snapshot
  builder (`ProteinViewSpec` / `proteinViewSnapshot`). Every launch path funnels
  through that one builder, so they cannot drift into different property
  subsets.

### Structure shorthand: `uniprotId` and `pdbId`

Instead of a full `url`, a structure may give a `uniprotId` (an AlphaFold model)
or a `pdbId` (an RCSB mmCIF):

```jsonc
{ "type": "ProteinView", "structures": [{ "uniprotId": "P04637" }] }
```

- `pdbId` resolves to `<pdbId>.cif` at hydration and is not stored.
- The view stores `uniprotId`. The structure loader asks AlphaFold DB's
  prediction API which of the accession's files to open, then fills in `url`.
- It opens the accession's own model: `P04637` opens the canonical model even
  beside an isoform's transcript, and `P04637-4` opens that isoform's.
- An accession AlphaFold DB folded as isoforms alone opens the isoform model
  folded from exactly the transcript's translation, else the longest.
- A spelled `AF-<id>-F1-model_v6.cif` is only the fallback for an unreachable
  API: dystrophin has fourteen isoform models and no F1 fragment, and the model
  version moves under every config already published.
- A `gene` launch picks the transcript's own model, an isoform's for an isoform
  transcript, and writes it as `url` on the structure the launch leaves to the
  gene: when the launch names no structure, or only a `uniprotId` on the launch
  itself.
- Every entry of `structures` names its own source, so
  `{ "gene": "TP53", "transcriptId": "NM_001126118.2", "structures": [{ "uniprotId": "P04637" }] }`
  opens the canonical model AF-P04637-F1 and aligns the isoform's transcript to
  it.
- An explicit `url` or `data` always wins over both shorthands, and a
  `uniprotId` beside it names the protein for the UniProt tracks instead
  ([UniProt feature tracks](uniprot-feature-tracks.md) covers when that is
  safe).
- The shorthand only sets the structure; it does **not** build the genome to
  protein connection. For that use a session spec's `transcriptId`.

### Which chain maps

- A structure with several polymer chains maps the transcript to the protein
  chain with the most identical residues over the shorter of transcript and
  chain. A short peptide beats the long partner it is bound to, and a fusion
  construct still wins on the chain that holds the whole transcript.
- DNA and RNA chains are never candidates.
- `mappedEntityId` (an mmCIF entity id, `"1"`, `"2"`, …) overrides that choice.
  The chain picker on the structure's header row writes it, so a saved session
  restores the chain the user chose along with the alignment computed against
  it.
- A snapshot can also carry its own `pairwiseAlignment`, transcript row first,
  each row spelling its whole sequence with `-` for gaps. The plugin maps it to
  the chain whose sequence the second row spells; `mappedEntityId` then only
  picks among chains that share that sequence.
- When no chain matches, the view reports that on its banner and recomputes the
  alignment, against the `mappedEntityId` chain when that is a protein chain and
  by the rule above otherwise. A session saved before 0.11.1 can hit this,
  because its alignment was computed from a sequence that spelled modified
  residues out.
- [Genome to structure alignment](genome-to-structure-alignment.md) has the
  measurements behind the rule.

### Stored preferences

- The view keeps six preferences in localStorage: `showAlignment`,
  `showProteinTracks`, `showAllFeatureTracks`, `compactTracks`,
  `autoScrollAlignment` and `showControls`.
- A stored preference only fills a setting the snapshot does not name, so an
  explicitly declared value always wins, even when it equals the property
  default.
- Every other setting, `showHighlight` and `zoomToBaseLevel` among them, stays
  with its view.

### The 1D annotation view

A LinearGenomeView launched as a 1D protein-annotation view carries a
`proteinLinkage` property: the `connectedViewId` of the genome view it came
from, the transcript `feature`, and the `uniprotId`.

- The plugin adds the property to every LinearGenomeView, so a hand-authored
  snapshot can set it and the 1D to genome hover highlight works after a reload
  or from a shared session.
- The snapshot carries no alignment. Each time the view opens, the plugin
  translates the transcript and aligns it to the sequence of the UniProt entry
  the view shows, so an isoform's residues land on their own codons: the Δ133
  isoform of p53 maps 132 residues into P04637.
- A residue with no counterpart on the other side lights nothing, and an entry
  too dissimilar to the transcript is not linked at all.

Its tracks:

- The view opens with every track it has: UniProt features with a section per
  feature type, antigen, AlphaMissense scores, AlphaFold confidence when the
  entry has a model, and ClinVar when the view is linked to a transcript on hg38
  or hg19.
- Each track's whole configuration is stored on the track inside the view's
  snapshot, under a trackId prefixed with the view's id, so a saved or shared
  session restores the tracks with the view and closing the view removes them.
- The ClinVar track is every missense substitution NCBI's ClinVar VCF classifies
  on the linked transcript, read by range over its coding span and translated on
  the genome under it. Each is placed on the entry residue its transcript
  residue aligns to, the same alignment the hover link uses.
- The ClinVar features ride inline in the track's configuration, so a saved
  session shows the calls as they were when it was launched.
- The session's own track list holds none of the 1D view's tracks, so the track
  selector does not list them and a closed one cannot be reopened from there.
  Launch the 1D view again to get a closed track back.
- A snapshot names no accession or numbering for the UniProt tracks; the plugin
  derives both when the structure loads, from the AlphaFold filename or from
  SIFTS. [UniProt feature tracks](uniprot-feature-tracks.md) explains how.

## Figures

A session can fix everything a structure figure needs.

- **In:** a ProteinView snapshot with the properties below
- **Out:** the same camera, drawing and annotations on every load and on Reset
  Zoom

```jsonc
{
  "type": "ProteinView",
  "structures": [
    {
      "pdbId": "9s9o",
      "filter": [{ "field": "chain", "oneOf": ["A"] }],
      "feature": {/* transcript */},
    },
  ],
  "camera": {
    "position": [74.7, 116.7, -65.4],
    "target": [91.1, 94.2, -46.2],
    "up": [-0.85, -0.2, 0.49],
    "mode": "orthographic",
  },
  "surface": { "encoding": { "opacity": { "value": 0.55 } } },
  "silhouettes": { "show": true },
  "occlusion": { "show": true },
  "marks": [
    {
      "site": "A:220",
      "mark": "stick",
      "encoding": { "color": { "value": "#d1007a" } },
    },
    {
      "site": "A1JMR",
      "mark": "stick",
      "encoding": { "color": { "value": "#f28e2b" } },
    },
  ],
  "distances": [{ "a": "A:46@NZ", "b": "A:80@NZ" }],
}
```

A launch takes the same properties beside `gene`, so one spec opens a gene's
structure as a figure without a serialized transcript:

```jsonc
{
  "type": "ProteinView",
  "gene": "TP53",
  "marks": [{ "site": "A:248", "mark": "sphere" }],
  "silhouettes": { "show": true },
}
```

### View properties

- `camera`: position, target and up in the structure file's coordinates. `mode`
  is `perspective` or `orthographic`; `radius` clips to a slab that deep either
  side of the target. A camera that does not place the eye, such as a point that
  is not three numbers, is refused with the reason.
- `surface`: a translucent molecular surface over each polymer, colored as the
  cartoon is; `encoding.opacity.value` is 0 to 1 and defaults to 0.45, the way a
  host display writes a part's constant, as in
  `indels: { encoding: { opacity: { value: 0 } } }`. A bare number,
  `"opacity": 0.55`, is the host's shorthand for that value, and the view stores
  the object. A 1.x `{ "opacity": 0.55 }` still loads and becomes that, but not
  beside an `encoding`, where `opacity` is refused like any member the surface
  does not read, by name; a 1.x opacity outside 0 to 1 is reported as
  `surface.opacity`. `show: false` draws no surface and keeps the settings
  beside it, as a host display turns off a part: `applyFigure` sets `surface`
  whole, so
  `{ surface: { show: false, encoding: { opacity: { value: 0.3 } } } }` keeps
  the opacity for when it is shown again. Leaving `surface` unset draws none
  too.
- `silhouettes`: outlines around every object, a part as `surface` is and as a
  host display's `legend: { show }` is: `{ "show": true }` draws them, and
  `show: false` or leaving it unset draws none. `true` and `false` are shorthand
  for `{ "show": true }` and `{ "show": false }` on every input, `applyFigure`
  included, and the view stores the part. A member other than `show` is refused
  by name.
- `occlusion`: ambient occlusion, which darkens crevices and folds so a cartoon
  reads as depth, a part spelled as `silhouettes` is; with `silhouettes`,
  Mol\*'s illustrative look.
- `marks`: sites drawn on their own, on any chain. A site is a residue (`B:11`),
  an atom of one (`A:248@NH2`), a component id (`A1JMR`) or a whole chain
  (`G:*`); `structure` indexes `structures`; `mark` is `sphere`, `stick`,
  `cartoon` or `text`, shorthand for the host's mark definition
  `{ "type": "sphere" }`, which the view also takes and stores as the bare type
  (a member other than `type` and `atoms` is refused), and
  `encoding.color.value` its color, any CSS color painted opaque, the mark
  display's spelling. A `cartoon` mark of a chain the structure's `chain`
  predicates leave out draws a partner protein, such as a virus's envelope
  protein, in its own color: its polymer only, where a chain site drawn as
  `sphere` or `stick` takes the chain's glycans and waters too. A bare `G` is
  the component, every guanine. A `text` mark writes `encoding.text.value`
  beside the site, in its color on a white ground, such as a gene's name on its
  chain,
  `{ "site": "A:*", "mark": "text", "encoding": { "text": { "value": "VHL" } } }`,
  the mark display's spelling of text. It needs its text, a non-blank string,
  and a `sphere`, `stick` or `cartoon` mark refuses `encoding.text`: to name a
  residue drawn as spheres, write a sphere mark and a text mark at the same
  site. A constant color's `name` is the mark's entry in the view's key, as a
  scale's `names` name its colors: one entry for each distinct name, such as
  `"color": { "value": "#d62728", "name": "hotspots" }` on every mark of an
  active site. A launch or `applyFigure` refuses a name written on two colors,
  which the one entry could not show; a saved session draws it in the first
  mark's color. A field color is keyed by its `legend` instead, so `name` is
  refused beside a `field`, and `legend` beside a `value`. A `site` is an
  address in the structure's own numbering, the one `distances` and figure
  anchors use, not a field predicate; write a residue with its chain, `A:248`,
  since a bare `R248` reads as a component id. A session written with the older
  `style` and string `color` (1.23 and 1.24) loads in this spelling, the string
  color joining an `encoding` beside it; one whose marks or distances still do
  not read is refused with the reason. A launch or `applyFigure` whose mark or
  distance names a structure the view lacks is refused too, while a saved
  session drops that mark or distance: before 1.26.1 removing a structure left
  the indices after it unchanged. A site the loaded structure does not have
  draws nothing and shows a notice above the view.
  - A `sphere` or `stick` mark's definition takes `atoms`: `all`, the default,
    draws every atom of each residue, and `sidechain` its side chain, with the
    CA it meets the backbone at and proline's N, Mol\*'s "Sidechain with Trace",
    so sticks over a cartoon reach out of it rather than doubling its backbone:
    `{ "site": "A:248", "mark": { "type": "stick", "atoms": "sidechain" } }`.
    The view stores the definition only for `sidechain`, and refuses `atoms` on
    a `cartoon` or `text` mark.
  - A mark takes a `site` or a `filter`, never both and never neither. A
    `filter` is the field predicates a structure's `filter` takes, over the same
    residue table, and the mark draws on every residue they pass:
    `{ "mark": "stick", "filter": [{ "field": "clinvarPathogenicCount", "gte": 1 }], "encoding": { "color": { "value": "#d62728" } } }`
    draws sticks on every residue with a pathogenic ClinVar substitution; a
    field that names a source adds its lookup to `transform`, as the color's
    does (see
    [per-residue values](per-residue-values.md#mark-the-residues-the-table-selects)).
    A filter mark with no `structure` draws on every structure of the view, and
    with one on that structure alone, where a site mark draws on the first,
    since a site is an address in one structure's numbering. It draws only
    residues its structure draws, the structure's own filter applying first,
    where a site mark can draw a chain the structure leaves out.
  - Its columns are fetched as a structure filter's are, and it draws once they
    arrive. A column that cannot load draws nothing for that mark and says so in
    a notice above the view, naming the mark and the structure, and so does a
    filter no residue passes. A `setColor` that drops a column a mark reads is
    refused, as for a structure's filter.
  - A filter mark's `encoding.color` takes `{ value, name }`, or the view
    color's own channel, `{ field, scale, legend }`, resolved as the view color
    is:
    `{ "mark": "sphere", "filter": [...], "encoding": { "color": { "field": "alphaMissense" } } }`
    colors each sphere by its residue's AlphaMissense score, and its key joins
    the view's legend under its own title. A string `legend` beside a field
    color is refused, since `encoding.color.legend` titles that key. A site mark
    takes `{ value, name }` alone, and a text mark takes no filter: a text per
    residue needs `encoding.text.field`, which the view does not read yet.
  - `encoding.size.value` scales a mark's geometry: spheres, sticks or a
    cartoon. It is a unitless multiple of the default thickness, not px as a
    host display's `size` is, so 1, the default, draws the mark as a session
    without `size` does, and 0.5 draws it half as thick, such as a residue small
    enough for the cartoon behind it to show. On a `text` mark it scales the
    text the same way.
  - The value is a number above 0 and at most 10, and a bare number,
    `"size": 0.5`, is the host's shorthand for it, stored as `{ value }`. A bare
    color string is not: the host reads a bare string as a field. Another value,
    or a member of `size` other than `value`, is refused by name. A value above
    3, likely written as px, draws and adds a line to the banner saying it is a
    multiple. A mark reads `color`, `size` and, on a text mark, `text`, so
    `strokeWidth`, `opacity` or any other channel is refused by name.
- `distances`: a dashed line between the nearest atoms of two sites, labelled in
  Å, with an optional `encoding.color.value`.
  - `encoding.strokeWidth.value` scales the line's thickness. It is the same
    unitless multiple as a mark's `size`, not px as a host display's
    `strokeWidth` is, checked the same way, bare-number shorthand included. A
    distance reads `color` and `strokeWidth` alone, so `size` is refused.

`applyFigure` refuses, by name, a mark or distance encoding the view does not
read: a channel or color member it does not take, a size or strokeWidth out of
range, and a 1.24 `color` beside an encoding color. 2.1 and earlier ignored
these, so a saved session drops them and opens, and a launch drops them with a
warning naming each; an in-range size or strokeWidth that 2.1 ignored now draws.

A launch that draws TP53's R248 as half-size red spheres, so the cartoon behind
them stays visible:

```jsonc
{
  "type": "ProteinView",
  "gene": "TP53",
  "marks": [
    {
      "site": "A:248",
      "mark": "sphere",
      "encoding": { "color": { "value": "#d62728" }, "size": { "value": 0.5 } },
    },
  ],
}
```

### Composing a figure from a script

An agent or a script sets the same properties on an open view with
`view.applyFigure(change)`, and reads back the camera a person arranged with
`view.currentCamera()`:

```js
const view = jb.view(viewId)
const saved = view.currentCamera()
view.applyFigure({
  camera: { ...saved, radius: 20 },
  marks: [{ site: 'A:248', mark: 'sphere' }],
  silhouettes: { show: true },
})
```

- `applyFigure` takes any of `camera`, `surface`, `marks`, `distances`,
  `silhouettes` and `occlusion`, spelled as above, and leaves the ones it does
  not name. A key given as `undefined` clears it: `{ marks: undefined }` draws
  no marks, `{ silhouettes: undefined }` turns the outlines off.
- The change is checked the way a snapshot is, and refused whole, naming every
  reason, if any of it does not read: a mark site that does not parse, a size or
  strokeWidth that is not above 0 and at most 10, a camera point that is not
  three numbers, a surface opacity outside 0 to 1, a key that is not one of the
  six.
- Each property is a session property, so a change is saved with the session,
  shared in its link, and undone like any other edit.
- The camera moves when `camera` changes, not only at load, and Reset Zoom
  returns to it. Mol\* animates the move, so read the camera once it has landed.
  `{ camera: undefined }`, or an undo that clears it, hands the camera back to
  Mol\*: its default projection and the canvas's own fog return, the scene is
  framed whole, and a structure added later is framed again.
- `currentCamera()` returns the camera on screen as a `camera` value, so
  `view.applyFigure({ camera: view.currentCamera() })` keeps the view as it is.
  Its `radius` is the slab Mol\* clips to, left out when that is the whole
  scene; a camera with a `radius` draws without fog. It throws while Mol\* has
  no canvas.
- To frame residues rather than write a camera,
  `structure.focusResidues(target)` selects them and turns the camera to them,
  taking the selection forms `locateResidues` takes (see
  [reading the view](launching.md#reading-the-result)); read `currentCamera()`
  afterwards to keep that framing.

### Structure properties

- `chains`: author chain ids to draw, such as one rung of a fibril or one copy
  of a homo-oligomer. The rest stay loaded and mapped but are not drawn. It is a
  shorthand: `chains: ["A"]` is exactly `{ "field": "chain", "oneOf": ["A"] }`,
  and the view stores it as that predicate in front of `filter`, so a saved
  session holds `filter` alone. What reads the chains a structure draws, such as
  the copy a superposition aligns by, reads its filter's `chain` predicates.
- `filter`: which residues to draw, as a list of field predicates, the spelling
  a JBrowse display's own `filter` takes. CCR5's Δ32 allele frameshifts after
  residue 184, so
  `{ "pdbId": "6meo", "chains": ["B"], "filter": [{ "field": "residue", "lte": 184 }] }`
  draws what the truncation leaves, beside a structure of the whole receptor.
  - Fields: the view's residue table, which the color reads too, so a filter and
    the color never disagree on a residue's value:
    - `residue`, the author residue number (`auth_seq_id`) a paper cites and
      `marks` address, and `chain`, the author chain id (`auth_asym_id`)
      `chains` lists;
    - the residue's own properties, on every chain: `plddt`, `bFactor`,
      `hydrophobicity`, `residueName`, `secondaryStructure` and `moleculeType`,
      valued as the color reads them: `secondaryStructure` as `alphaHelix`,
      `threeTenHelix`, `piHelix`, `betaStrand`, `turn`, `bend`, `coil`, `dna`,
      `rna` or `carbohydrate`, and `moleculeType` as `protein`, `DNA`, `RNA`,
      `PNA`, `saccharide`, `water`, `ion`, `lipid`, `other` or `unknown`; and
      `mappedChain` (`mapped`, `ligand` or `other`). A name outside a field's
      set, such as `moleculeType` `ligand`, is refused, since no residue reads
      it;
    - `exon`, the number of the exon a mapped residue's codon is in, as the exon
      color numbers it;
    - `position`, the 1-based position on the transcript's protein a `values`
      lookup keys its rows on, for the residues the alignment to the transcript
      places: `{ "field": "position", "range": [100, 300] }` draws a domain by
      the transcript's numbering whatever the structure's author numbers are;
    - any column a `lookup` step in the view's `transform` makes, such as
      `{ "field": "af", "gte": 0.01 }`, and `alphaMissense`,
      `clinvarPathogenicCount`, `alignmentDomain` or `alignmentSite`, whose
      lookups the view adds to `transform` when no step gives a column of that
      name, as it does for the color.

    `structure` is a color field alone and is refused: a structure's filter
    reads its own residues. `residue` and `chain` narrow the structure as it
    loads; every other field narrows it once its values are known, so the
    structure draws what the rest admit until then. A residue the field says
    nothing about passes no predicate: a ligand under `hydrophobicity`, or
    another chain under `exon`, `position` or a column, which place values on
    the mapped chain alone. A field that cannot be read fails closed: the
    structure draws nothing, since showing what the filter asks to hide is the
    worse error, and the structure's row in the view header names the field and
    the reason, such as a column whose track fails or places nothing, or `plddt`
    on an experimental structure (see
    [per-residue values](per-residue-values.md#filter-a-structure-by-the-residue-table)).

  - Operators: `equal`, `lt`, `lte`, `gt`, `gte`, `range` (`[low, high]`, both
    ends included), `oneOf`, and `valid`: `false` draws the residues the field
    describes but gives no value, `true` those it gives one. A field of names
    (`chain`, `residueName`, `secondaryStructure`, `moleculeType`,
    `mappedChain`) takes `equal` and `oneOf` alone. `valid` is refused where it
    would not ask what it seems to: on `residue`, `chain`, `residueName`,
    `secondaryStructure`, `moleculeType` and `mappedChain`, which are never
    missing where they say anything, on a values column with a `default`, which
    fills every residue, and on a `count` or `distinct`, which reads 0 where
    nothing falls, so only a residue outside the alignment lacks a value (test
    `equal: 0` instead). It reads on `plddt`, `bFactor`, `hydrophobicity` (an
    unknown residue has none), `exon` and `position` (a residue off the
    alignment has none) and the other columns. A values lookup naming residues,
    with `{ "field": "hide", "valid": false }`, draws the mapped chain without
    them, such as the residues an exon skip removes.
  - A structure draws the residues every predicate passes: `chains: ["B"]` with
    `{ field: "residue", lte: 184 }` draws residues 1-184 of B and nothing else.
    Within one predicate every operator must pass too, so `equal` beside `oneOf`
    either adds nothing or passes no value: a launch, `setColor`, `addStructure`
    and `applyFigure` refuse the pair, and a saved session draws it with a
    banner notice.
  - The residues it leaves out are not drawn at all: a session highlight on one
    draws nothing rather than spheres in empty space. They stay loaded, mapped
    and selectable, so the alignment panel, the genome mapping and `marks` read
    the whole structure.
  - A bound ligand is numbered in the same author series as the polymer, well
    above its last residue, so an `lte` bound leaves the ligand out too.
  - A filter that does not read is refused with the reason, naming the structure
    and the predicate. So is a predicate on a column the view has no lookup for.
  - An AlphaFold model drawn without its low-confidence residues:
    `{ "uniprotId": "P04637", "filter": [{ "field": "plddt", "gte": 70 }] }`.

### Labels

A session highlight labelled as a protein change, such as `E46K`, keeps that
name on the genome band and reads, on each structure, as the residue that
structure has there: `Glu46` on wild type, `Lys46` on the mutant.

Under `encoding: { color: { field: 'mappedChain' } }` a bound ligand draws
orange; crystallization additives (glycerol, sulfate, PEG and the like) stay
grey.

## Upgrading from 3.0

3.0's `alignmentDomain` was a field of the view's own that drew two layers: the
cartoon by the domain a residue sits in, and sticks on the side chains of the
alignment's sites, in one key of two groups. 4.0 spells both in the grammar
every other color and mark uses. A 3.0 session, a launch, `setColor` and the
color menu's **Domains from the alignment** all lift
`{ "encoding": { "color": { "field": "alignmentDomain" } } }` to:

```json
{
  "encoding": { "color": { "field": "alignmentDomain" } },
  "transform": [
    {
      "type": "lookup",
      "from": {
        "source": "msa",
        "filter": [{ "field": "kind", "equal": "domain" }]
      },
      "ops": [
        { "op": "smallest", "field": "accession", "as": "alignmentDomain" }
      ]
    },
    {
      "type": "lookup",
      "from": {
        "source": "msa",
        "filter": [{ "field": "kind", "equal": "site" }]
      },
      "ops": [{ "op": "smallest", "field": "accession", "as": "alignmentSite" }]
    }
  ],
  "marks": [
    {
      "mark": { "type": "stick", "atoms": "sidechain" },
      "filter": [{ "field": "alignmentSite", "valid": true }],
      "encoding": { "color": { "field": "alignmentSite" } }
    }
  ]
}
```

The mark joins the end of the session's `marks`, so the marks written keep the
index a notice names them by, and the lift adds it once, whatever order its keys
are written in. A color of `alignmentDomain` lifts this way only while no lookup
step gives the column; a session saved afterwards holds the steps and reads as
written. A session whose own step, one not of the `msa` source, gives a column
named `alignmentSite` keeps that column and gets no stick mark over it. The
color menu's **Sites from the alignment as side chains** adds and removes the
mark, and another color from the menu keeps it and the lookup it reads.

| 3.0                                                                                                   | 4.0                                                                                                                                                                                                                                         | On input                             |
| ----------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------ |
| The cartoon colored by the smallest domain over each residue                                          | The same colors, through the `alignmentDomain` column                                                                                                                                                                                       | Lifted on every input and `setColor` |
| Sticks on each site residue's side chain and CA, the smallest site's color on top                     | The same residues, atoms and colors, through the stick mark; its bonds draw at the stick mark's proportions, a little thicker beside the atoms                                                                                              | Lifted on every input and `setColor` |
| One key, "Domains (cartoon)" and "Sites (side chains)"                                                | The view's key, "Domains from the alignment", and the mark's, "Sites from the alignment", the same entries in each; the domain key gains a no-value row for the residues outside every domain, and lists the domains on the structure alone | Nothing to lift: the key changes     |
| Mol\*'s own ball-and-stick, such as a ligand's bonded residues, in the site's color at a site residue | In the domain's color, as every representation of the structure takes the view's color; the site's sticks over the side chain keep the site's color                                                                                         | Nothing to lift: the picture changes |
| `alignmentDomain` refused in a filter and on a mark's color                                           | A lookup column a structure's filter and a mark read like any other                                                                                                                                                                         | Read on every input                  |
| No sticks, and no word, where the alignment has no site on the structure or none is connected         | The mark draws nothing and says why in a notice above the view, beside the header row's line for the color                                                                                                                                  | Nothing to lift                      |

Against msaview 5.22.0 and earlier, which send the features and one color object
over `accession`, the lift draws the same picture. From msaview 5.23.0 a column
of another field the alignment's marks color by, such as `type`, paints in the
alignment's colors for it; see
[per-residue values](per-residue-values.md#the-lookup-step-a-named-source).

## Upgrading from 2.x

Every 2.x session opens, and draws as before except where a row below says the
picture changes; a 2.x launch link opens as before except where a row says a
launch refuses it. The view lifts each retired spelling when it reads a saved
session, a launch, `addStructure` or `applyFigure`, and a session saved
afterwards holds the 3.0 spelling, which 2.x does not read. "Every input" means
all four that take the member.

| 2.x                                                                                              | 3.0                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | On input                                                                                                                                                                                                                                                                        |
| ------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A structure's `chains: ["A"]`                                                                    | `filter: [{ "field": "chain", "oneOf": ["A"] }, ...]`, the predicate in front of the structure's own filter                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | Lifted on every input; `chains: []` lifts to nothing and draws every chain, as it did; `chains` that is not a list of chain ids is refused by name, and a launch link drops it with a warning naming it                                                                         |
| A structure's `hidden: true`                                                                     | `show: false`, as `surface.show` is; a saved session writes `show` only when it is `false`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | Lifted on every input; `show` wins where both are written                                                                                                                                                                                                                       |
| `structure.setHidden(true)`, and `hidden` in `view.report` and `structure.report`                | `structure.setShow(false)`, and `show` in both reports                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | Renamed: a script calling `setHidden` or reading `hidden` must change                                                                                                                                                                                                           |
| `{ "site": "A:*", "mark": "none", "label": "VHL" }`                                              | `{ "site": "A:*", "mark": "text", "encoding": { "text": { "value": "VHL" } } }` in its place, keeping its color, key entry and `structure`; a size on it, which 2.x read on no `none` mark, is dropped                                                                                                                                                                                                                                                                                                                                                                       | Lifted on every input                                                                                                                                                                                                                                                           |
| A `sphere`, `stick` or `cartoon` mark with a `label`                                             | The mark without it, and a text mark at the same site and structure, in its color, at the end of `marks`, so every mark keeps the index a problem names it by; the key entry stays on the geometry mark                                                                                                                                                                                                                                                                                                                                                                      | Lifted on every input; a label on a mark with a `filter`, beside a `text` mark, or one that is not text, is refused by name                                                                                                                                                     |
| `mark: "none"` with no label, which drew nothing                                                 | Nothing                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      | A saved session drops it and says so in the banner, as it does a mark or distance whose `structure` is past the last, so the notices that name the rest by their stored index read against what was written; a launch drops it with a warning, `applyFigure` refuses it by name |
| `mark: "spheres"`, `"sticks"` (1.24's `style` included)                                          | `mark: "sphere"`, `"stick"`, as the host's and Vega-Lite's are                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | Lifted from a saved session and a launch; `applyFigure` refuses a plural by name with the singular                                                                                                                                                                              |
| A mark's `legend: "active site"`                                                                 | `encoding.color: { "value": "#d62728", "name": "active site" }`, the default orange where the mark named no color; marks sharing a name share one key entry                                                                                                                                                                                                                                                                                                                                                                                                                  | Lifted on every input; a `legend` beside a field color, which its own `legend` keys, is refused; marks sharing a `legend` in two colors draw as 2.x drew them, keyed in the first's color, while a launch or `applyFigure` refuses a `name` written on two colors               |
| A field color's `legend.missingLabel`                                                            | `legend.invalid`, the key's name for the residues `scale.invalid` colors: the scale gives their color and the legend their name                                                                                                                                                                                                                                                                                                                                                                                                                                              | Lifted wherever a color is read, the view's and a filter mark's, on every input and `setColor`; one written beside `invalid` is refused by name                                                                                                                                 |
| `silhouettes: true`, `occlusion: false`                                                          | `{ "show": true }`, `{ "show": false }`, parts as `surface` is; `view.silhouettes` reads the part                                                                                                                                                                                                                                                                                                                                                                                                                                                                            | The booleans stay shorthand on every input; the view stores the part                                                                                                                                                                                                            |
| No shorthand: `size`, `strokeWidth` and `surface.encoding.opacity` took `{ "value": 0.5 }` alone | A bare number, `"size": 0.5`, is shorthand for `{ "value": 0.5 }`, the host's shorthand; the view stores the object                                                                                                                                                                                                                                                                                                                                                                                                                                                          | Read on every input; a bare color string stays refused, since the host reads a bare string as a field                                                                                                                                                                           |
| `mark` took the type's name alone                                                                | The host's mark definition, `mark: { "type": "sphere" }`, also reads; the view stores the bare type                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | Read on every input; a definition with a member other than `type`, or no `type`, is refused by name                                                                                                                                                                             |
| A residue `moleculeType` could not tell drew in the unkeyed no-value grey                        | It reads `unknown` and paints in the key's `Unknown` color                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | Nothing to lift: the picture changes                                                                                                                                                                                                                                            |
| A `size` or `strokeWidth` above 3 drew without comment                                           | It draws the same, and the banner and `view.report`'s notices add a line saying it is a multiple of the default thickness, not px as a host display's is                                                                                                                                                                                                                                                                                                                                                                                                                     | Nothing to lift                                                                                                                                                                                                                                                                 |
| A cartoon mark of a chain the structure's `chain` predicate draws whole                          | Unchanged in a saved session, which draws it as 2.x did                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      | A launch or `applyFigure` refuses it, as 2.x refused it beside `chains`                                                                                                                                                                                                         |
| An ordinal `scale.scheme`, which 2.x ignored                                                     | It paints: a categorical scheme (`tableau10`, `set2`, `okabeito` and the rest) gives the values its colors, and a ramp is sampled once per domain value, the field's own domain where none is written, so `{ "field": "structure", "scale": { "scheme": "reds" } }` paints the structures along the ramp; a value outside the domain takes the row palette from its first color, where 2.x went on past the colors it had dealt the domain (`{ "field": "chain", "scale": { "domain": ["A", "B"], "scheme": "reds" } }` paints C the first row-palette color, not the third) | Nothing to lift: the picture changes; a ramp with no domain at all keeps the row palette, with the host's notice                                                                                                                                                                |
| A `range` shorter than its domain beside a ramp `scheme`                                         | The rest from the scheme, as the host fills them; 2.x filled them from the default ramp, or on an ordinal scale from the row palette, or painted them `unknown` under "Other" where one was written                                                                                                                                                                                                                                                                                                                                                                          | Nothing to lift: the picture changes                                                                                                                                                                                                                                            |
| A threshold with a ramp `scheme` and no cuts                                                     | Every residue the default ramp's first sample, as the host paints it, where 2.x painted the scheme's first: `{ "field": "bFactor", "scale": { "type": "threshold", "scheme": "reds" } }`                                                                                                                                                                                                                                                                                                                                                                                     | Nothing to lift: the picture changes                                                                                                                                                                                                                                            |
| A `scheme` with no `range` on a field with colors of its own                                     | The scheme's colors, where 2.x painted the field's own, on `plddt`, `clinvarPathogenicCount`, `hydrophobicity`, `alphaMissense`, `residueName`, `secondaryStructure`, `moleculeType`, `mappedChain` and `alignmentDomain`: a ramp sampled over the field's values or intervals, or along a linear field; a categorical scheme over an ordinal field's values, or the default ramp on a threshold or linear field, with the host's notice                                                                                                                                     | Nothing to lift: the picture changes                                                                                                                                                                                                                                            |
| A predicate's `equal` beside `oneOf`, both to pass                                               | Unchanged where read: the view draws what both admit, which is nothing where the `oneOf` leaves the `equal` value out; the host warns of the pair                                                                                                                                                                                                                                                                                                                                                                                                                            | A saved session opens with a banner notice naming the predicate; a launch, `setColor`, `addStructure` or `applyFigure` refuses it by name                                                                                                                                       |

What 3.0 adds reads alongside the 2.x spelling: the residue table a structure's
`filter`, a filter mark and the color share (`residue`, `position`, the
residue's own properties, `exon` and the lookup columns), text marks and marks
with a `filter`. A filter or a mark reads a per-atom field such as `bFactor` at
the residue's trace atom, the CA a cartoon colors the residue by, so a filter
and the color agree.
