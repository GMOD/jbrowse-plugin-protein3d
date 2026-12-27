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

- msaview: in a connected view showing two genomes, which takes a location typed
  for each (`{hg38}chr17:… {mm39}chr17:…`), a hover or a click on an alignment
  column can mark or scroll to the other genome's chromosome of the same name:
  `bpToPx` takes the first region holding the name and the coordinate. A MAF
  region names its assembly, but a transcript does not and is read as the view's
  first one, so store the assembly with `connectedFeature` first; mapping
  several genomes (msaview #45) needs that too.
