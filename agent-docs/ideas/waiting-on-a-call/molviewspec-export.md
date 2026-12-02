---
name: molviewspec-export
description:
  Export the current protein view as a MolViewSpec (MVSJ/MVSX) state, so a
  figure opens in molstar.org, PDBe, RCSB or an MVS notebook; the Mol* we bundle
  already ships the builder and validator.
---

MolViewSpec (https://molstar.org/mol-view-spec-docs/) is Mol*'s declarative
scene tree: `download → parse → structure → component → representation → color`,
plus `label`, `tooltip`, `focus`, `camera`, `canvas` and `primitives`. The
bundled molstar 5.13.1 supports format version 1
(`node_modules/molstar/lib/extensions/mvs/`: `MVSData.createBuilder`,
`validationIssues`, `toMVSJ`, `toMVSX`; types derived from io-ts codecs).

Ranked by value over cost (read 2026-12-01):

- **Export (worth doing).** Our figure maps across directly: a mark is a
  component (selector expression) with a `ball_and_stick`, `spacefill` or
  `cartoon` representation and a color; `label` is a label node; `distances` are
  `primitives.distance_measurement`; the surface is a `surface` representation
  with an `opacity` node; `camera` is MVS's `camera`. The view's colour exports
  as static per-residue colours keyed by `label_seq_id` (`schema: residue`),
  already resolved through the transcript alignment, in an MVSX annotation file;
  the scale and legend go into the snapshot description. `silhouettes`,
  `occlusion`, `camera.radius` and `camera.mode` have no MVS counterpart.
  Unverified: whether an annotation may be an inline `data:` URI, which decides
  MVSJ against MVSX.
- **Borrow spellings (cheap, when a feature needs them).** Per-component
  `opacity`, `tooltip` text, `clip`, `focus` with `radius_factor`, and
  multi-state snapshots with markdown descriptions (MVS stories).
- **Import (not worth it).** An MVS scene has no transcript, so it carries none
  of the genome link; at most a subset (selector → `site`, color →
  `encoding.color`) could become a launch.

Waits on the owner's call: whether a "download as MolViewSpec" menu item, or an
`exportMolViewSpec()` on the view for agents, is wanted.
