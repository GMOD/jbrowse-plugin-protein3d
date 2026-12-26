---
name: audit-leftovers
description:
  Bugs a whole-repo audit reproduced or traced and nobody has fixed, smallest
  first; pick one up when touching the file it names.
---

Each was reproduced unless marked traced.

## Drawing

- An ordinal scale over `plddt` paints the view grey with no notice
  (`applyColorTheme.ts` `fieldValues`); a mark's names each number.

## Lifecycle

- Undo rebuilds the view's structures, so they load again and the selection
  goes. An identifier on the structure node would keep them.
- A view's fixed camera is applied again each time its structures settle, once
  more after a chain pick and twice after a structure is added (`savedCamera.ts`
  `keepSavedCamera`, and the Camera.Reset that ends a superposition), which
  undoes a rotation the reader made. Applying it once needs the superposition to
  leave out its reset, and a new clipping radius when a structure is added:
  under `manualReset` Mol\* never refreshes `radiusMax`, so today's second apply
  is what keeps a larger structure from being clipped.

## Launches and sessions

- The launch dialog takes the first of the fragment models AlphaFold DB lists
  under one accession as the whole protein: SARS-CoV-2's P0DTD1 opens residues
  1368-1493 on a row titled full-length. The listing gives each model's start
  and end, which `p2s_mapper` drops; the 1D view matches `AF-<acc>-F1` instead.
- A lookup step's `from.filter` whose bounds meet at a number they leave out, or
  whose `noneOf` lists its `equal`, passes no record and says nothing
  (`transformPairLines`); a structure's and a mark's filter say so.

## Simplifications

- `storedFigure.ts` re-parses what `checkedFigure` just validated. Dropping it
  passes every test, but over 200,000 random figures it differed in three ways
  to settle first: empty `encoding` objects kept, unknown `camera` members kept,
  and the caller's own objects stored, which MST freezes.

## Checks

- No workflow runs `check-demos`, and `check-host-floor` runs only at release.

## Other repos

- `p2s_mapper`: RCSB aligns a fluorescent protein's chromophore as one residue
  where UniProt has three, so features past it sit two residues off (1EMA).
- `g2p_mapper`: on the reverse strand CDS rows sort by start where JBrowse sorts
  by end, which differs only when one row holds another.
- msaview: `genomeToMSA` compares a hover's refName and not its assembly, so a
  hover on another genome's chr17 lights a column.
