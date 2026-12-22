---
name: audit-leftovers
description:
  Bugs a whole-repo audit reproduced or traced and nobody has fixed, smallest
  first; pick one up when touching the file it names.
---

Each was reproduced unless marked traced.

## Drawing

- `applyColorTheme.ts` `fieldValues`: the `exon` color takes its exon count from
  the first structure with a transcript, so a second transcript's higher exons
  paint grey and are missing from the key.
- `surface.ts`: a surface draws nothing, silently, on a peptide or a gappy
  chain, whose preset draws one `all` component rather than a `polymer` one.
- `applyColorTheme.ts` `fieldValues`: a `bFactor` ramp and the `chain` key read
  the whole structure, so waters and chains left out stretch the ramp and add
  rows.
- An ordinal scale over a numeric field paints grey on a mark, and on the view
  for `residue`, with no notice (`residueSelection.ts` `residueColorValues`,
  `color/proteinColorTheme.ts`).
- A labelled highlight does not fade a surface built after it (`model.ts` paints
  the surface after the highlight sync).

## Lifecycle

- Undo rebuilds the view's structures, so they load again and the selection
  goes. An identifier on the structure node would keep them.
- A chain picked while the first alignment runs is dropped by a remount
  (`structureAligner.ts`, the `choose` decision).
- The ready marker does not count the highlight, visibility and distance syncs,
  so a capture straight after `applyFigure({ distances })` can miss the line.
- Removing the one loaded structure beside a failed one leaves its distance
  notice and the color key.

## Launches and sessions

- `launchProteinView.ts`: a `feature` with no sequence is never translated,
  which the schema says it is, and an entry of `structures` with a `feature` of
  its own takes the launch's sequence.
- `proteinTrackSetup.ts`: the 1D view's AlphaMissense url is spelled by hand and
  404s for any protein that is not human. Taking it and the pLDDT url from
  `fetchAlphaFoldModels` where the view opens would also stop an isoform's pLDDT
  landing on the entry, and drop `confidenceUrl` from five signatures.
- `launchSpec.ts` `colorMembers`: a view whose alignment sites mark was turned
  off comes back with it.
- `upgradeSnapshot.ts`: a mark's misplaced `color` or `label` of the wrong type
  is dropped without a notice rather than refused.
- `fieldPredicates.ts`: `gt: 5, lt: 5` and `equal` beside a `noneOf` of the same
  value pass validation.
- With "Zoom to base level" off, a click does nothing while the genome view
  shows another chromosome (`proteinToGenomeMapping.ts`, traced).

## Simplifications

- `storedFigure.ts` re-parses what `checkedFigure` just validated. Dropping it
  passes every test, but over 200,000 random figures it differed in three ways
  to settle first: empty `encoding` objects kept, unknown `camera` members kept,
  and the caller's own objects stored, which MST freezes.
- `closedValueProblems` (`color/sources.ts`) and `levelProblems`
  (`residueFilter.ts`) are one check.
- The paint, highlight, camera reset and marks reactions in `model.ts`
  `afterAttach` could be `make…` modules, as the loader and superposer are.

## Checks

- `pnpm test:docs` runs hard-coded copies of the examples and never reads
  `docs/launching.md`.
- No workflow runs `check-demos`, and `check-host-floor` runs only at release.
- The npm package carries the tests and `src/test_data`, about 1 MB.

## Other repos

- `p2s_mapper`: RCSB aligns a fluorescent protein's chromophore as one residue
  where UniProt has three, so features past it sit two residues off (1EMA).
- `g2p_mapper`: on the reverse strand CDS rows sort by start where JBrowse sorts
  by end, which differs only when one row holds another.
- msaview: `genomeToMSA` compares a hover's refName and not its assembly, so a
  hover on another genome's chr17 lights a column.
