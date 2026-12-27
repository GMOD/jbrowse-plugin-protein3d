---
name: audit-leftovers
description:
  Bugs a whole-repo audit reproduced and nobody has fixed, by area; pick one up
  when touching the file it names.
---

## Lifecycle

- Undoing any change to the view, its height included, rebuilds its structures,
  so they load again and the selection goes. An identifier on the structure node
  would keep them; check a saved session, which has none, and a copied view.
- A saved camera without a radius can be applied before the cartoon is drawn, so
  its clip depth depends on timing: 26 Å against the scene's 64 in some loads of
  the HBB E6V pocket figure, a little more fog at the back. Waiting for the
  drawing fixes it and changes existing figures.
- After a reader zooms to a residue, a chain pick, an added structure or an undo
  under a saved camera leaves the eye and opens the clipping to the whole scene,
  so nearer parts can cover the residue.

## Checks

- No workflow runs `check-demos`, and `check-host-floor` runs only at release.

## Other repos

- msaview: `genomeToMSA` compares a hover's refName and not its assembly, so in
  a connected view showing two genomes, a hover on the other one's chr17 lights
  a column. A hover in another view is already left out.
