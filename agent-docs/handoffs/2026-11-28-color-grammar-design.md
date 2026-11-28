# protein3d's `color` speaks the host's channel grammar

Draft for review, 2026-11-28. Supersedes the flat spelling on branch
`color-any-field-scale` of `~/src/jb2plugins/jbrowse-plugin-protein3d` (commits
d13dec2, ecc4301), which extended protein3d's 1.36 flat colour object
(`{ field, scale: 'linear', domain, range, labels, title }`) with a flat
`scale: 'categorical'`. Nothing on the branch is released.

The reference is jbrowse-components' channel grammar: ADR-238 (every display
speaks Vega-Lite), ADR-240, ADR-205/233 (categorical deal), ADR-151, and
`packages/core/src/util/colorScale.ts`, `colorSchemes.ts`, `colorRamp.ts`. The
user's steer (ADR-238): ideal grammar-of-graphics terms, churn is fine if the
end state is ideal, and if the host's grammar is wrong, fix the host too.

## Goal

A protein view's `color` is the host's color channel, so a user moving between a
JBrowse track's `encoding.color` and a protein view's `color` writes the same
object, gets the same validation messages, and the same colors for the same
scale. The fields are the protein view's own (residue and structure properties),
each with a preset in the host's `FieldPreset` form.

## Shape

```ts
color = {
  value?: string                  // a constant color; no field
  field?: ProteinField
  scale?: {
    type?: 'ordinal' | 'linear' | 'log' | 'symlog' | 'threshold'
    domain?, range?, names?, scheme?, reverse?,
    domainMin?, domainMax?, domainMid?, domainQuantile?,
    unknown?, invalid?
  }
  legend?: { title?, descending? }
  // data members of the two data fields, unchanged from 1.36:
  trackId?, stat?, scoreField?, filter?   // field: 'track'
  values?                                 // field: 'values'
}
```

Every member means what it means in `@jbrowse/core/util/colorScale.ts`.

## Fields and their presets (`FieldPreset`, host form)

| field                    | preset scale                                                                                                 | notes                                                    |
| ------------------------ | ------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------- |
| `plddt`                  | threshold `[50, 70, 90]`, AlphaFold's four colors, names                                                     | Mol\* paints until a `scale` is written                  |
| `bFactor`                | linear, ends from the data                                                                                   | Mol\* paints until a `scale` is written                  |
| `chain`                  | ordinal, no domain (dealt)                                                                                   | author chain id; Mol\* paints until a `scale` is written |
| `structure`              | ordinal, domain `"1".."n"` = view positions, names = structure labels                                        | new; always the plugin's painter                         |
| `residueName`            | ordinal, domain = Mol\*'s residue names, range = Mol\*'s colors, not closed                                  | Mol\* paints until a `scale` is written                  |
| `secondaryStructure`     | ordinal, closed: `alphaHelix threeTenHelix piHelix betaStrand turn bend coil dna rna carbohydrate`           | Mol\* paints until a `scale` is written                  |
| `moleculeType`           | ordinal, closed: `protein dna rna pna saccharide lipid water ion other` (+ Mol\*'s "unknown", spelling open) | Mol\* paints until a `scale` is written                  |
| `hydrophobicity`         | linear −4.5..4.5, mid 0                                                                                      |                                                          |
| `alphaMissense`          | linear 0..1, mid 0.5                                                                                         |                                                          |
| `clinvarPathogenicCount` | threshold `[1,2,3,4]`, Reds                                                                                  |                                                          |
| `track`, `values`        | linear, ends from the data                                                                                   | data members as today                                    |
| `exon`                   | ordinal, dealt by exon number                                                                                | today a fixed palette; becomes a preset                  |
| `mappedChain`            | ordinal closed `mapped`/`other`, two colors                                                                  | today fixed; becomes a preset                            |
| `domain` (MSA domains)   | `identity`: each residue paints the color the MSA view gives it                                              | today fixed; host's identity scale fits exactly          |

## Rules

- **Mol\*'s painter is the preset of six fields.** `{ field: 'chain' }` and
  `{ field: 'chain', legend: { title } }` paint with Mol\*'s own theme and key,
  as today. A written `scale` member, even `scale: {}`, paints through the
  plugin's scale with the field's preset under it (`withPreset`). This replaces
  the branch's "any member switches" rule, which `unknown` alone tripped.
- **Ordinal, as the host.** `domain` orders values and `range[i]` colors
  `domain[i]`; a value `domain` leaves out, or every value with no domain, is
  dealt a palette entry (ADR-205's deal; deterministic here, since a protein
  view knows all its values: names sorted, `structure` by position). `unknown`
  paints every value the domain leaves out (refused with no domain, host rule
  `unknown-domain`); `invalid` paints a residue with no value. `names` name
  `domain` values. A closed preset refuses a domain value outside its vocabulary
  (`domain-levels`).
  - This changes the branch's grey-for-out-of-domain to the host's dealt colors;
    grey is `unknown: '#cccccc'`, written.
- **Ramps.** `linear`, `log`, `symlog`; `domainMin`/`domainMax`/`domainMid`;
  `reverse`; `scheme` from the host's `COLOR_SCHEMES` (stop tables copied from
  `colorRamp.ts`); `range` of ≥ 2 colors. An end left unset follows the data for
  `bFactor`, `track` and `values`, through `domainQuantile` (default the
  2nd–98th percentile the plugin uses today).
- **Threshold.** Ascending cuts; `range` one longer, else sampled from the
  scheme or the preset ramp; `names` per interval; `legend.descending`.
- **Switching scale type** keeps a numeric field's preset colors only through
  `withPreset`'s rule (a preset fills only while the written type equals its
  own); the other type samples the default scheme unless `range`/`scheme` is
  written. (Today's branch carries preset colors across types; the host does
  not. Open question.)
- **Validation.** The plugin refuses a launch over the problems the host's
  `colorProblems` reports, with the host's messages, plus the plugin's own
  (unknown field, a data member on the wrong field).

## Shared code

The host's `colorScale.ts` imports nothing "so `jbrowse validate` carries a
copy". protein3d supports hosts back to v5.0.0-beta.12, which may not export it,
so the plugin vendors `colorScale.ts`, `colorSchemes.ts` and the stop tables of
`colorRamp.ts` verbatim under `src/vendor/jbrowse-color/`, with a test that
fails when they drift from `~/src/jbrowse-components` (or a pinned copy). The
plugin's painters (Mol\* themes, alignment rows, legends) read the resolved
scale through it.

## Legacy (1.36 flat) lift

On session load and spec launch, a flat object lifts to the channel:
`scale: 'linear'|'threshold'` → `scale.type`; `domain`, `range`,
`domainMin/Max/Mid` → under `scale`; `labels` → `scale.names` (threshold);
`title` → `legend.title`; a reversed linear (`domainMin > domainMax`) → ordered
ends with `reverse: true`. `colorScheme` names keep lifting. The branch's
`scale: 'categorical'` never ships.

## Host changes proposed

- **`names` on a ramp names its ends** (two entries; three with `domainMid`).
  The host flags any ramp `names` (`names-domain`), so protein3d's 1.36 presets
  ('Hydrophilic'/'Hydrophobic', 'Likely benign 0'/'Likely pathogenic 1') and its
  users' flat linear `labels` have no spelling. Pathogenicity and hydropathy
  keys name their ends in every genomics tool.
- **`invalid` on every scale type.** A residue (or feature) with no value is
  painted the display's no-value grey on ramps and thresholds with no way to
  choose its color; the host refuses `invalid` off ordinal (`invalid-scale`).
- Others the reviews find.

## From the correctness review of the branch (to carry into the rewrite)

- Preset `names` must follow `withPreset`'s rule: they fill only while `domain`
  is unwritten. The branch kept preset labels over a written ordinal domain
  (`secondaryStructure` with `domain` + `range` was refused, or keyed wrong) and
  over written threshold cuts (`plddt` with `domain: [70]` keyed "very low
  <50"); the latter is on main too.
- `structure` colors come from a per-model position registry Mol\* cannot see:
  the theme needs a `contextHash` (or revision) over the registered positions,
  or a removed structure keeps its old color.
- The legend's Other row appears exactly when `unknown` is written (host); the
  branch showed it for closed vocabularies that cover every value.
- Mol\* custom properties (DSSP, pLDDT) should attach only for the fields that
  read them: one provider per field, or a cheaper attach.

## Open questions for review

- Is "no `scale` written → Mol\*'s painter" principled enough, or should the
  presets reproduce Mol\*'s colors so there is one painter?
- `moleculeType`'s "unknown" value beside `scale.unknown`: rename the value?
- Should `exon`, `mappedChain` and MSA `domain` move into presets in this
  release, or later?
- Data members (`trackId`, `values`, …) on the channel: keep (shipped), or move
  under a `data`/transform object now that the spelling changes anyway?
- Vendoring vs a runtime import with a fallback for older hosts.
- `structure` keyed by view position: reordering recolors. Acceptable?

## Revision after two design reviews (Fable: grammar; Opus: feasibility)

Corrections to the draft:

- The host's preset is the color object's defaults, not a painter beside it, and
  `colorSlotsOf` cannot tell `scale: {}` from no scale: "Mol* paints until a
  scale is written" is not host grammar.
- Ordinal with a short `range`: listed values paint `entries[i % size]` over
  `range` + the fallback palette; unlisted values are dealt from the same pool
  (hash slot first, ADR-205/233), first-seen, held. A sorted deal would recolor
  chains on screen when a structure is added.
- Threshold over written cuts keeps the preset `range` (first n entries);
  missing entries sample the default ramp. Host threshold cuts are strings.
- `domainQuantile` (default 1 = extremes; per-sign clipping) is not today's
  2nd–98th trim; either way some colors change.
- Host validation is notices, not refusal; types/CSS/scheme names are not
  checked by `colorProblems`.
- `unknown` off ordinal is `unknown-scale`; a preset domain satisfies
  `unknown-domain`; presets carry `missing` (a level a no-value feature files
  under), which pairs with `invalid`.
- `identity` needs CSS colors as field values; MSA domains fit an ordinal preset
  filled from the MSA view better (users can recolor an accession).
- `scheme` applies to ordinal and threshold too; no categorical schemes exist.
- `legend.show` exists (ADR-238).
- "Same colors" needs the deal (`display-kit colorConfigSchema.ts`,
  `ui/colors.ts` row palette incl. OKLCH relight), `rampMidT`,
  `quantileExtent.ts`, `thresholdScale.ts`, not just three files.
- Lift entry points: snapshot preprocessor (`model.ts:337`), `setColor`
  (`model.ts:457`), `launchViewSettings` (`launchProteinView.ts:44`); flat
  writers/readers: `GenomeTrackColorDialog.tsx:236-250`,
  `alignmentDomains.ts:166-182`, internal `colorScale.ts` types, `colorChannel`.

Host changes, verdicts:

- `names` on a ramp naming its ends: a real gap (no ADR rejects it). Two names =
  domainMin/domainMax, mid optional (presets have a mid and two names).
- `invalid` on every scale type: the host is wrong to limit it (Vega-Lite's
  invalid handling is not scale-typed; ordinal-only was where it was first
  needed).
- Also worth proposing: numeric `FieldPreset.domain`; even sampling from a
  threshold `range` longer than its intervals; categorical scheme names.

Reviewers' recommendations on the open questions:

- One painter: reproduce Mol*'s tables as presets (pLDDT cut semantics then
  follow the host: a value on a cut takes the interval above).
- `moleculeType` "unknown" → the preset's `missing` level, painted by `invalid`.
- `exon`, `mappedChain` now as ordinal presets; MSA `domain` as an ordinal
  preset filled from the MSA, field renamed `alignmentDomain`.
- Data members: `stat` is Vega-Lite's `aggregate`, `filter` ADR-238's predicate
  list, `trackId`/`values` a data source; `field` names the score.
- `structure` keyed by a stable structure id, names = labels; first-seen deal.
- Shape: `encoding: { color }` leaves room for later channels.

Sequencing (Opus): host changes + release → vendor or import at a floor that has
them, with a drift test against the `@jbrowse/core` devDependency →
`liftColor` + presets in FieldPreset form → entry points + validation →
readers/painters → docs (test-docs checks examples) → structure-field painters
with one Mol* provider per field and a revision prop. Deferrable without
respelling: log/symlog, scheme, reverse, domainQuantile, legend.descending,
value, structure field, exon/mappedChain/domain presets. Decide now: channel
shape and data members, the Mol*-painter rule, the lift rules, moleculeType's
unknown.
