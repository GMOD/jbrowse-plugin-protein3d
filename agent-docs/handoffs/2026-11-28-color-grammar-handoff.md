# Handoff: protein3d's colour speaks the host's channel grammar (2026-11-28)

## State

- This branch (`color-any-field-scale`, worktree
  `~/src/jb2plugins/jbrowse-plugin-protein3d-scales`) is a PROTOTYPE in the
  superseded flat spelling (`scale: 'categorical'`, `labels`, `title` beside
  `field`). Do not land or release it. Its useful parts: the Mol* structure
  field theme (`src/ProteinView/structureFieldColorTheme.ts`: chain,
  structure, residueName, secondaryStructure, moleculeType, plddt, bFactor
  readers; per-model structure registry), `rowScale` for the alignment
  rows, the legend `labelsAsGiven`/Other row, tests. Full suite, e2e,
  typecheck and lint were green on it.
- apollo-reviewers' panel d was shot on this prototype build (see that repo's
  HANDOFF.md); it needs respelling and a reshoot on the released plugin.

## Decisions (owner, after Opus + Fable reviews)

- The view's colour is `encoding: { color }`, exactly the host's channel
  (`@jbrowse/core/util/colorScale.ts` `ColorSlots`): `field`, `scale:
  { type, domain, range, names, scheme, reverse, domainMin/Max/Mid,
  domainQuantile, unknown, invalid }`, `legend: { title, descending }`.
- Carry a pinned copy of the host's colour code, not a runtime import
  (owner, 2026-11-28, reversing the earlier review call: "runtime
  dependencies can be very tricky and bug prone surface"). Copy the
  self-contained host modules (`packages/core/src/util/colorScale.ts`
  imports nothing, and `jbrowse validate` already carries a generated copy)
  into `src/vendor/jbrowse-color/` with a sync script that stamps the host
  commit; own the painting (ramps, ordinal deal, thresholds → Mol* `Color`)
  in a thin adapter. No host floor change; protein3d keeps supporting the
  hosts it does today.
- One painter: Mol*'s colours become host-style `FieldPresets`; no
  "Mol* until a scale is written" rule.
- Joined data is a `transform: [{ type: 'lookup', ... }]` step in the host's
  step shape (see `2026-11-28-color-data-spelling.md`), not `data` +
  channel `aggregate`.
- `structure` keyed by a stable structure id (not view position), names =
  structure labels, first-seen deal (ADR-205). `moleculeType`'s Mol*
  "unknown" becomes the preset's `missing` level painted by `invalid`.
  MSA domains: ordinal preset filled from the MSA, field `alignmentDomain`.
  `exon`, `mappedChain` become ordinal presets.
- 1.36 flat objects (and `colorScheme` names) lift on load through ONE
  function at every entry: snapshot preprocessor (`model.ts` ~337),
  `setColor` (~457), `launchViewSettings` (`launchProteinView.ts` ~44);
  fix flat writers/readers `GenomeTrackColorDialog.tsx:236-250`,
  `alignmentDomains.ts:166-182`, internal `colorScale.ts` types,
  `colorChannel`, `proteinTrackSetup.ts`.
- Host validation gives notices, not refusal; keep refusing only malformed
  input.

## Host work (jbrowse-components)

- Branch `color-ramp-names-invalid`, worktree
  `~/src/jbrowse-components/.claude/worktrees/color-ramp-names-invalid`:
  `ec065e490c` ramp `names` name the two ends; `56ad583032` `invalid` on
  every scale type (all ramp/threshold painters incl. mark GPU uniform),
  ADR-238/240/108 amendments. `pnpm verify` + 776 suites green.
- Landed on host main 2026-11-28 (`1e75a9c972`..`9bd94cc705`) after the
  Fable review's fixes and an Opus re-review. `names` is read from the
  setting apart from the paint encoding (it left `ContinuousRef`), `invalid`
  under identity is an `invalid-scale` notice, and `invalid-color` names an
  `invalid` equal to a `range` colour or the not-a-number grey. Not pushed
  or released yet.
- Owner said protein3d may land on main without a
  PR; for the host, land per its CLAUDE.md (ff-merge from the primary
  checkout) and ask the owner before cutting a beta.
- Later host proposals: `lookup` step on the mark display; numeric
  `FieldPreset.domain`; even sampling from a threshold range longer than its
  intervals; categorical scheme names.

## Next

- Host commits ride the next routine host beta; protein3d does not wait on it.
- protein3d: new branch from main implementing the decisions above (commit
  order: presets + lift + adapter → entry points + notices → painters and
  readers → transform lookup → docs (test-docs checks examples) → structure
  field painters with one Mol* provider per field and a revision prop);
  independent reviews; land; `pnpm version patch`.
- Reshoot apollo-reviewers panel d with the new spec.
