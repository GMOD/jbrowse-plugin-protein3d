# The secret sauce: one encoding, every view

A structure viewer colors residues, a genome browser draws tracks, and a
sequence panel shades letters. This plugin puts all three on one screen, joined
by the genome coordinate, so it can do what none of them does alone: show one
variable the same way in every view. Grammar-of-graphics terms fit the idea: a
variable (pLDDT, hydropathy, conservation) is the data, the genome → transcript
→ structure mapping is the coordinate transform, a palette with its cuts is the
scale, and the 3D cartoon, the alignment strip and the linear track are three
geoms drawing the same mapping.

This page records what the plugin already does on that principle and the ideas
that build on it, ranked, with the reason each is or isn't worth doing yet.

## What already works this way

**One color channel, one preset per field.** The view's color is JBrowse's
`encoding: { color }` channel (a `field`, a `scale`, a `legend`), and
`src/ProteinView/color/presets.ts` holds each residue field's defaults in the
host's `FieldPreset` form:

- `plddt`, a threshold scale over AlphaFold's four confidence bands, painted by
  the alignment strip, its legend and the 1D confidence track, and in 3D by the
  same scale.
- `hydrophobicity`, a linear Kyte-Doolittle ramp with `domainMid: 0`.
- `residueName`, `secondaryStructure` and `moleculeType`, ordinal scales that
  carry Mol\*'s own tables, held to them by a test; `chain`, `structure` and
  `exon`, ordinal scales dealt from the host's row palette, first seen first;
  `mappedChain`, a closed ordinal of mapped, ligand and other.
- Any column a `lookup` step in `transform` joins on: a genome track's features
  under each codon, ClinVar's or AlphaMissense's records, the connected MSA's
  features, or values the session gives per residue. `alphaMissense`, a linear
  ramp with `domainMid: 0.5`, and `clinvarPathogenicCount`, a threshold scale,
  are such columns, kept with their scales in
  `src/ProteinView/color/sources.ts`, as are `alignmentDomain` and
  `alignmentSite`, ordinals in the colors the connected MSA deals.

A copy of the host's color code (`src/vendor/jbrowse-color`, synced by
`pnpm sync-host-color`) resolves every scale, and `color/paint.ts` turns the
resolved scale into colors: one painter for the 3D cartoon (through the Mol\*
theme in `color/proteinColorTheme.ts`), the alignment strip's rows, the key and
the sticks. A test holds the painter to the `@jbrowse/core` devDependency, color
for color. `UNIPROT_FEATURE_COLOR` is the categorical object over UniProt's
feature types.

**The legend comes from the scale, not beside it.** The header's key is built
from the resolved scale (`colorKeyOf` in `color/resolve.ts`), the same one that
paints the cells, and the strip legends read it too. A new palette therefore
can't ship with a key that disagrees with it.

**Every cross-view link goes through the genome.** A structure hover reaches
msaview as genome highlights, and an MSA hover reaches a structure through
genome → transcript → structure (`connectedHover.ts`). No view addresses another
by column or residue index, which is why the color ideas below can reuse the
same path.

Two failures show the principle at work. Before 2026-09-25, the menu's
"Hydrophobicity (Kyte-Doolittle)" drew Mol\*'s Wimley-White theme, which runs
green for hydrophobic where the strip runs orange, and the linear pLDDT track
drew two colors split at 50 where the other views drew four bands. Neither
failure threw an error, and a reader had no way to tell which view was right.

## Ideas, in the order worth doing

### 1. Paint any genome track onto the structure (done)

This was the idea no other tool has. A JBrowse session already holds per-base
data a structural biologist wants on the cartoon: phyloP conservation, gnomAD
constraint, ClinVar density, a user's own bigWig. A `lookup` step in the view's
`transform` joins a track's features under each residue's codon, reduced by
`mean`, `max`, `min` or `count`, and the color, a structure's `filter` or both
read the column (`docs/per-residue-values.md`). The path:

- the plugin fetches genome data through the host's `CoreGetFeatures` RPC
  (`trackScoresSource.ts`);
- the structure model maps each residue to its codon (`p2gCodon`) and places the
  column's values on the mapped entity.

The 3D theme reads those values from a registry the view owns, keyed by Mol\*
model (`placedValueRegistry.ts`), because a Mol\* theme receives its data as
serializable params and per-residue arrays for every structure and every NMR
model do not belong there. A structure's `filter`, a selection over concrete
`label_seq_id`s, takes the same values without the registry. The `lookup` step
is the plugin's own; the host has none, and a later host `lookup` step on the
mark display would let a JBrowse display read the same step.

### 2. Color the structure by the MSA's conservation

msaview's react-msaview already computes per-column conservation
(`columnCounts`, `propertyConservation`). Mapping a column to its codon is the
bridge `connectedHover` already walks for a hover, so conservation can reach the
structure along the same genome path, never by column number (see
`agent-docs/reference/genome-mapping.md` for why a column-number path is wrong).
With the lookup step from idea 1 in place, this is a second kind of lookup
source rather than a new mechanism.

### 3. A windowed hydropathy row

Kyte and Doolittle read hydropathy over a sliding window: 9 residues for surface
regions, 19 for transmembrane segments. One value per residue is mostly noise,
and a 19-window row is how a transmembrane helix becomes visible. Compute the
window over the **transcript's** translation, not the structure sequence: a
structure without `entity_poly_seq` skips unobserved loops, and a window would
silently bridge the gap. Draw it as its own labelled row, since it is a
different stat from the per-residue strip.

### 4. Residue tracks as declared layers

Once ideas 2 and 3 exist, the hardcoded `confidenceCells` /
`hydrophobicityCells` and the `showAllFeatureTracks` switch generalize into a
`residueTracks` field in `ProteinViewSpec`: each entry names a source, a stat
and a scale, and the view draws it in the strip and offers it as a 3D color
field. Wait until at least two real sources exist, so the shape comes from use
rather than guesswork. A new optional snapshot field is safe on released hosts,
but it is a public spec to maintain.

### 5. An explicit column scale

The alignment panel maps column to pixel as `col * CHAR_WIDTH` at every call
site (27 across 9 files) and inverts it by hand in three places
(`useAlignmentColumnHover.ts`, `SplitString.tsx`). A `colToPx`/`pxToCol` pair
makes zooming the panel a change of scale rather than of a constant. Worth doing
only when zoom arrives or those files are already open; on its own it changes no
pixel.

### Not recommended: one x axis across structure panels

Each structure panel has its own x, the alignment column, so R248 sits at a
different x in 1TUP's panel than in 1YCR's. A shared transcript-position axis
would line panels up like small multiples, but a structure's insertions relative
to the transcript then need a display of their own. The panels show one at a
time today, so the gain is small against a real design problem.

## Constraints every idea inherits

- **Track color is a display-level `color` scale.** Check a track color live on
  main (`docs/testing.md`), counting pixels per band; the 2026-09-25 check found
  two configs that tsc, lint and unit tests passed but that showed the track as
  an error.
- **Color field names are persisted.** A session saves the view's `encoding` and
  `transform`, so rename no field or column; lift the old name instead, as
  `liftColor` lifts a 1.36 flat `color` and a `colorScheme` name.
- **Mol\* themes register per plugin.** `registerColorThemes` runs for every
  view's plugin, and a name missing from the registry paints grey silently.
- **Modified residues need the canonical sequence.** Mol\* codes MSE and TPO as
  `X`; `entity_poly.pdbx_seq_one_letter_code_can` names the parent, which is
  where the strip's letters come from. Any per-residue theme keyed by residue
  name has to read it too, or the 3D view and the strip disagree.
