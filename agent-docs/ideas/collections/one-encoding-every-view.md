---
name: one-encoding-every-view
description:
  Ideas that build on the one color channel every view paints through
  (`docs/how-it-works.md`, "One encoding, every view"), in the order worth
  doing: MSA conservation on the structure, a windowed hydropathy row, residue
  tracks as declared layers, an explicit column scale, and the constraints each
  inherits.
---

## Color the structure by the MSA's conservation

msaview's react-msaview already computes per-column conservation
(`columnCounts`, `propertyConservation`). Mapping a column to its codon is the
bridge `connectedHover` already walks for a hover, so conservation can reach the
structure along the same genome path, never by column number (see
`agent-docs/reference/genome-mapping.md` for why a column-number path is wrong).
With the `lookup` step in place, this is a second kind of lookup source rather
than a new mechanism.

## A windowed hydropathy row

Kyte and Doolittle read hydropathy over a sliding window: 9 residues for surface
regions, 19 for transmembrane segments. One value per residue is mostly noise,
and a 19-window row is how a transmembrane helix becomes visible. Compute the
window over the **transcript's** translation, not the structure sequence: a
structure without `entity_poly_seq` skips unobserved loops, and a window would
silently bridge the gap. Draw it as its own labelled row, since it is a
different stat from the per-residue strip.

## Residue tracks as declared layers

Once the two ideas above exist, the hardcoded `confidenceCells` /
`hydrophobicityCells` and the `showAllFeatureTracks` switch generalize into a
`residueTracks` field in `ProteinViewSpec`: each entry names a source, a stat
and a scale, and the view draws it in the strip and offers it as a 3D color
field. Wait until at least two real sources exist, so the shape comes from use
rather than guesswork. A new optional snapshot field is safe on released hosts,
but it is a public spec to maintain.

## An explicit column scale

The alignment panel maps column to pixel as `col * CHAR_WIDTH` at every call
site (27 across 9 files) and inverts it by hand in three places
(`useAlignmentColumnHover.ts`, `SplitString.tsx`). A `colToPx`/`pxToCol` pair
makes zooming the panel a change of scale rather than of a constant. Worth doing
only when zoom arrives or those files are already open; on its own it changes no
pixel.

## Not recommended: one x axis across structure panels

Each structure panel has its own x, the alignment column, so R248 sits at a
different x in 1TUP's panel than in 1YCR's. A shared transcript-position axis
would line panels up like small multiples, but a structure's insertions relative
to the transcript then need a display of their own. The panels show one at a
time today, so the gain is small against a real design problem.

## Constraints every idea inherits

- **Track color is a display-level `color` scale.** Check a track color live on
  main (`DEVELOPING.md`, "Live checks"), counting pixels per band; the
  2026-09-25 check found two configs that tsc, lint and unit tests passed but
  that showed the track as an error.
- **Color field names are persisted.** A session saves the view's `encoding` and
  `transform`, so rename no field or column; lift the old name instead, as
  `liftColor` lifts a 1.36 flat `color` and a `colorScheme` name.
- **Mol\* themes register per plugin.** `registerColorThemes` runs for every
  view's plugin, and a name missing from the registry paints grey silently.
- **Modified residues need the canonical sequence.** Mol\* codes MSE and TPO as
  `X`; `entity_poly.pdbx_seq_one_letter_code_can` names the parent, which is
  where the strip's letters come from. Any per-residue theme keyed by residue
  name has to read it too, or the 3D view and the strip disagree.
