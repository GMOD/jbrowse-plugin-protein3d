# Handoff: protein3d's colour speaks the host's channel grammar (2026-11-28)

## State

- Branch `color-grammar` (worktree
  `~/src/jb2plugins/jbrowse-plugin-protein3d-grammar`), from main at 1.36.2,
  carries phases 1 and 2. Not pushed, merged or released.
  - `596f236` vendors the host's colour code into `src/vendor/jbrowse-color`
    (`scripts/sync-host-color.mjs <host checkout> [--check]`, stamped with host
    commit `0e87e0b6b8` and a sha256 per file) and adds the painter
    (`src/ProteinView/color/paint.ts`) with a test asserting equal hex against
    the `@jbrowse/core`/`display-kit` beta.19 devDependencies.
  - `5ea83d2` presets (`color/presets.ts`), the setting and its validation
    (`color/setting.ts`), `liftColor` and resolution.
  - `7a5b065` (`feat!`) wires it in: model `encoding`/`transform`, one Mol*
    theme (`color/proteinColorTheme.ts`) for every field, the six Mol* fields
    included, entry points, readers, writers, tests.
  - `ceebeb8` fixes what an independent review found (each with a test that
    fails on the commit before), declares `legend.missingLabel`, and removes
    duplicates and most docblocks. `c12e605` runs whole colours through the
    host's resolution in the equality test and adds `pnpm sync-host-color` and
    `sync-host-color:check`.
- Phase 2 (same branch, after the review round):
  - `139db45` refuses a lookup column two steps (or one step) give; the color
    reads the one column of that name (`find`, no longer `findLast`).
  - `4533b37` the no-value row for residues a field is defined for but gives no
    value (`X` under hydrophobicity): a recolor scans the drawn structures with
    the field's reader (`drawsNoValue` in `proteinColorTheme.ts`) and returns
    `unvalued`, the structures that draw such a residue; `colorKey` adds the row
    for the shown ones. Placed fields keep `drawsUnvaluedResidue`.
  - `8de6847` the `structure` field: each structure model has a volatile
    `structureId`; the view keeps `dealtStructureIds` (first seen first, kept
    after a removal) and `viewPresets` gives `structure` an ordinal preset with
    that `domain` and the labels as `names`; the theme reads the id off a
    `registerStructureId` registry and its `contextHash` follows the ids.
  - `4127982` the genome-track dialog replaces only the track lookup the color
    read and keeps the view's other lookups.
  - `410565a` a structure's `filter` tests lookup columns (below).
  - `676f1e0` docs in the new spelling; `b73b391` the no-score message names
    `ops`.
  - The filter design: a predicate on a lookup column is tested on the mapped
    entity's residues once the column's values are placed. A residue with no
    value passes no test, so the other chains and ligands are not drawn.
    `drawnTests` takes `columns` (`entityId`, `labelSeqIds`) beside `chains` and
    `filter`; the load draws what the other predicates admit (cells tagged by
    kind), and the color autorun calls `drawOnlyColumnResidues` to narrow them
    once `filterColumnResidues` is known, then refreshes `drawnResidueIds`.
    Session highlights and alignment sites take `columns` too. Lookup columns
    ride no Mol* registry: the filter is a selection over concrete ids. A column
    that cannot load fails closed (nothing is drawn) and the structure's status
    line names the column and the reason. A saved setting the view refuses loads
    with no color but keeps its lookups when they read alone, and the snapshot's
    filter columns come from the written transform; the palette menu and the
    genome-track dialog go through `chooseColor`, which reports a refusal to the
    session's `notifyError`.
  - A structure asks each genome-track source its color or filter reads, one
    slot per field or column name (`variantEffectAsks`, `variantEffects` by
    slot, one `makeVariantEffectLoader` per slot, so the loader is unchanged); a
    source feeds the color and the filter from one slot. `setColor` and the
    snapshot refuse a filter on a column the setting lacks.
- Pre-2.0 spelling pass (branch `pre-2.0-spelling`, worktree
  `~/src/jb2plugins/jbrowse-plugin-protein3d-pre2`, from main, not pushed):
  - `position` joins `residue` as a refused column name.
  - The values lookup is `{ from: { values: {...} }, as?, default? }` for the
    keyed map (`as` defaults to `value`, no `fields`) and
    `{ from: { values: [rows], key? }, fields, default? }` for rows (`key`
    optional, `position` the only value); a step refuses a member its form does
    not read. `default` is the value every residue of the mapped entity takes
    where the session gives none, so a highlighter's background is an ordinary
    ordinal category. An ordinal key now lists names in `domain` order first.
  - `surface: { encoding: { opacity: { value } } }`; 1.x `{ opacity }` lifts in
    `checkedFigure` and the launch reader. The `surface-in-the-mark-spelling`
    idea is deleted.
  - `legend` refuses members other than `title`, `descending`, `missingLabel`,
    and `encoding` channels other than `color`, naming the member.
  - The default no-value row reads "(no value)", the host's `NO_VALUE_LABEL`.
  - A filter on a session-values column fails closed once the alignment is ruled
    out (`alignmentSkipped`, `error`, or no transcript sequence), and the status
    line names the column and the reason.
- Pre-2.0 final pass (branch `pre-2.0-final`, worktree
  `~/src/jb2plugins/jbrowse-plugin-protein3d-final`, from main, not pushed):
  - Every track lookup op needs `as`; the default naming is gone.
  - log, symlog and `domainQuantile` paint as the host does, pinned by
    `paint.test.ts`; ordinal `scheme` is the one member still a notice.
  - The colour channel refuses members other than `field`, `value`, `scale`,
    `legend`.
  - `liftSurface` lifts only a surface with no `encoding` and keeps its other
    keys; a 1.x opacity out of range is reported as `surface.opacity`.
  - Session values say why they colour nothing (`alignmentFailure`) and when
    there are none; the genome-track dialog writes numeric cuts; `RowKey` is an
    observer for `pnpm lint:eslint`.
- The prototype branch `color-any-field-scale` is superseded; its structure
  field readers now live in `proteinColorTheme.ts`.
- apollo-reviewers' panel d was shot on the prototype and needs respelling and a
  reshoot on the released plugin.

## Decisions (owner, after Opus + Fable reviews)

- The view's colour is `encoding: { color }`, exactly the host's channel
  (`@jbrowse/core/util/colorScale.ts` `ColorSlots`): `field`,
  `scale: { type, domain, range, names, scheme, reverse, domainMin/Max/Mid, domainQuantile, unknown, invalid }`,
  `legend: { title, descending }`.
- Carry a pinned copy of the host's colour code, not a runtime import (owner,
  2026-11-28, reversing the earlier review call: "runtime dependencies can be
  very tricky and bug prone surface"). Copy the self-contained host modules
  (`packages/core/src/util/colorScale.ts` imports nothing, and
  `jbrowse validate` already carries a generated copy) into
  `src/vendor/jbrowse-color/` with a sync script that stamps the host commit;
  own the painting (ramps, ordinal deal, thresholds → Mol* `Color`) in a thin
  adapter. No host floor change; protein3d keeps supporting the hosts it does
  today.
- One painter: Mol*'s colours become host-style `FieldPresets`; no "Mol* until a
  scale is written" rule.
- Joined data is a `transform: [{ type: 'lookup', ... }]` step in the host's
  step shape (see `2026-11-28-color-data-spelling.md`), not `data` + channel
  `aggregate`.
- `structure` keyed by a stable structure id (not view position), names =
  structure labels, first-seen deal (ADR-205). `moleculeType`'s Mol* "unknown"
  becomes the preset's `missing` level painted by `invalid`. MSA domains:
  ordinal preset filled from the MSA, field `alignmentDomain`. `exon`,
  `mappedChain` become ordinal presets.
- 1.36 flat objects (and `colorScheme` names) lift on load through ONE function
  at every entry: snapshot preprocessor (`model.ts` ~337), `setColor` (~457),
  `launchViewSettings` (`launchProteinView.ts` ~44); fix flat writers/readers
  `GenomeTrackColorDialog.tsx:236-250`, `alignmentDomains.ts:166-182`, internal
  `colorScale.ts` types, `colorChannel`, `proteinTrackSetup.ts`.
- Host validation gives notices, not refusal; keep refusing only malformed
  input.

- Phase 1 rulings (coordinator and owner, during the build; they override the
  design draft where it differs):
  - The lift is the only compatibility surface; nothing else branches on 1.36,
    and it need not reproduce 1.36's colours. Breaking changes are taken where
    the cleaner design needs them.
  - The painter is a second implementation of the host's ramps, middle stop,
    threshold sampling, quantile ends and deal; an equality test pins it to the
    devDependency. It paints through a 256-entry table as the host does. Ramp
    `names`, `invalid` off ordinal and the row palette's capped pale lap are on
    host main but not in beta.19: add equality cases with the devDependency
    bump.
  - The middle stop: 1.36's `fartherOf` rule and the host's `rampMidT` are the
    same function (t' = 0.5 + (v - mid) / 2·max(mid - min, max - mid)); the view
    follows `rampMidT`.
  - Lookup columns get their preset from the view, keyed by output name, winning
    over a host preset of the same name (`strand`, `impact`): a linear ramp
    titled by what it reads, e.g. "ClinVar VCF (max INFO.AF per codon)", not by
    its `as`. Every op names its column with `as`, as Vega-Lite's aggregate
    transform requires; there is no default name (`max_INFO_AF`).
  - The lookup step is plugin-owned, not Vega-Lite's lookup (an interval join
    plus aggregate). Session values: `from: { values: { "248": -2.1 } }` for one
    column, named by `as` (default `value`), rows with `fields` for several
    (`key` defaults to `position`, its only value). `default`, Vega-Lite's
    lookup member, is the value each residue of the mapped entity takes where
    the session gives none. Values may be names, painted through an ordinal
    scale.
  - `invalid` paints only a mapped residue with no value; residues the field
    says nothing about (another chain under a placed value, a ligand under
    hydrophobicity or secondary structure) keep a fixed grey.
  - Highlighter idiom: values naming the residues to mark and a `default` for
    the rest (a values column holding names takes an ordinal preset, so no
    `scale.type` is needed), an ordinal `domain`/`range` that lists the default
    as one more name, e.g. kras_g12c as
    `values: { "12": "Residue 12", "60": "Switch II" }, default: "KRAS"` with
    `domain: [..., "KRAS"]` (pinned by `color/resolve.test.ts`). Without
    `default`, `invalid` paints a mapped residue with no value and
    `legend.missingLabel` names that row (`applyColorTheme.test.ts`). The 1.36
    code-threshold highlighters still lift and paint as before
    (`color/inHouseSessions.test.ts` pins every shape our own sessions ship);
    the lift sets no `missingLabel`, since they give every residue a code and
    draw no no-value row.
  - `legend.missingLabel` is a local extension of the vendored `ColorSlots`, as
    the host's mark display declares it; its default is the host's "(no value)".
    `legend` and `encoding` refuse what the view does not read.
  - `position` and `residue` are not lookup column names. A surface's constant
    is `encoding.opacity.value`, as ADR-238 writes a part's.
  - A lookup column may not take a protein field's name (refused). An ordinal
    key lists every level of a closed vocabulary, else only the values met;
    values `unknown` paints share one Other row. pLDDT reads only structures the
    view registers as carrying confidence, and a pLDDT ramp with no ends runs 0
    to 100. A lookup column off its preset's scale keeps its title.
  - Exons are dealt in exon order over the transcript's exon numbers; chains
    first seen first across structures; session names first seen first.
  - A saved colour the lift cannot make paintable loads as none; launch and
    `setColor` refuse it.
  - Deferred, painted as if absent with a notice: ordinal `scheme`, since the
    host names no categorical schemes. log, symlog and `domainQuantile` paint as
    the host's `makeScoreNormalizer` and `scaleExtent` do (log floors a
    non-positive low end at 1, symlog is sign(x)·log1p(|x|), the middle stop
    goes through the same normalizer, open ends follow the quantile per sign and
    a log scale's positive values), and the key runs the ramp end to end.

## Host work (jbrowse-components)

- Branch `color-ramp-names-invalid`, worktree
  `~/src/jbrowse-components/.claude/worktrees/color-ramp-names-invalid`:
  `ec065e490c` ramp `names` name the two ends; `56ad583032` `invalid` on every
  scale type (all ramp/threshold painters incl. mark GPU uniform),
  ADR-238/240/108 amendments. `pnpm verify` + 776 suites green.
- Landed on host main 2026-11-28 (`1e75a9c972`..`9bd94cc705`) after the Fable
  review's fixes and an Opus re-review. `names` is read from the setting apart
  from the paint encoding (it left `ContinuousRef`), `invalid` under identity is
  an `invalid-scale` notice, and `invalid-color` names an `invalid` equal to a
  `range` colour or the not-a-number grey. Not pushed or released yet.
- Owner said protein3d may land on main without a PR; for the host, land per its
  CLAUDE.md (ff-merge from the primary checkout) and ask the owner before
  cutting a beta.
- Later host proposals: `lookup` step on the mark display; numeric
  `FieldPreset.domain`; even sampling from a threshold range longer than its
  intervals; categorical scheme names.

## Next

- protein3d ships this as 2.0.0 (`pnpm version major`, owner's call): the launch
  spelling and `setColor` change, default colours change, and sessions saved
  after the change do not load in 1.36. The release notes lead with those
  breaking changes (the `feat!` commit's BREAKING CHANGE footer lists every
  colour a 1.36 session sees change); git-cliff groups by type, so move them to
  the top by hand when the version commit writes CHANGELOG.md. `preversion` runs
  `check-ci`, so push main and let CI pass before `pnpm version major`;
  `postversion` pushes the tag, which publishes.
- Phase 2 and the pre-2.0 spelling pass are on main. Later-major items from the
  2.0 review: `agent-docs/ideas/collections/grammar-after-2-0.md`. Left before
  the release:
  - `legend.missingLabel` from the vendored grammar once the host promotes it to
    its shared `ColorSlots`, dropping the local extension.
- Host: carry ramp `names`/`invalid` equality cases at the next devDependency
  bump.
- When the version commit writes CHANGELOG.md, trim the BREAKING CHANGE footers
  on `3af353d`, `39c61a7` and `d3fe91f` to what a 1.36 user sees: they describe
  changes from unreleased 2.0 shapes (`fields: ['value']`, legend refusal,
  `position` as a column name), which no released version ever accepted.
- After 2.0: respell our own specs (jbrowse-components website specs and
  tutorials, apollo-reviewers `spec_fixed3.json`) to the new idiom; reshoot
  apollo-reviewers panel d.
