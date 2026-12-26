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
- A saved camera without a radius can be applied before the cartoon is drawn, so
  its clip depth depends on timing: 26 Å against the scene's 64 in some loads of
  the HBB E6V pocket figure, a little more fog at the back. Waiting for the
  drawing fixes it and changes existing figures.
- After a reader zooms to a residue, a chain pick under a saved camera leaves
  the eye and opens the clipping to the whole scene, so nearer parts can cover
  the residue.

## Launches and sessions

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

- msaview: `genomeToMSA` compares a hover's refName and not its assembly, so a
  hover on another genome's chr17 lights a column.
