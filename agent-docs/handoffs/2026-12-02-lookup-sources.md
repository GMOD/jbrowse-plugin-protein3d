# Handoff: lookup sources in place of source-named fields (2026-12-02)

## Decision

The owner raised source-named colour fields as a grammar-of-graphics
antipattern. An Opus draft and a Fable review settled on this scope:

- **Build, as one minor:**
  - **`distinct`.** A new lookup op that counts the distinct values of `field`
    among a residue's records, 0 where none pass. It is Vega-Lite's name, and it
    works on tracks too.
  - **`from: { source: 'clinvar' | 'alphaMissense', filter? }`.** A new `lookup`
    source, read with `ops` as a track's records are.
    - `clinvar` yields one record per missense substitution placed on the
      transcript (`placeClinVarOnTranscript`, `clinVarSource.ts`). Fields:
      `category`, the gravest classification (`clinVarCategory`, the vocabulary
      the 1D ClinVar track colours), and `substitution`, the amino-acid change
      such as `R248Q`.
    - `alphaMissense` yields one record per substitution from AlphaFold DB's
      CSV. Fields: `score` (0–1), `am_class` and `substitution`.
    - `am_class` takes the file's own values (`LPath`, `Amb`, `LBen`), and the
      refusal lists them.
    - A field a source does not yield is refused, naming the fields it does
      yield.
    - `count` and `distinct` read 0 where nothing passes, as a ClinVar count
      reads 0 today. A track lookup keeps its own refusal when its features
      carry no number.
  - **The lift.** `liftColor` expands `{ field: 'clinvarPathogenicCount' }` and
    `{ field: 'alphaMissense' }` into the canonical step plus the same field
    name as the column's `as`, so `encoding.color.field` is unchanged.
    - ClinVar: `filter category oneOf [pathogenic, likely pathogenic]`,
      `distinct substitution`.
    - AlphaMissense: `mean score`.
    - Each keeps today's key title and scale (`color/presets.ts`).
    - The bare names stay accepted input that expands, as 1.36 colours do.
    - The special fetch paths for the two fields go.
- **Park:** `alignmentDomain`. It names its source the way `exon` and `plddt`
  do. Its fault is the hidden side-chain sticks layer, a `marks` problem that
  waits on the Marks bullet in
  `agent-docs/ideas/collections/grammar-after-2-0.md`.
  - Data-driven marks should arrive once, with that redesign.
  - A live source such as msaview's needs a computed path, not the loader cache,
    which fetches once.
- **Not built:**
  - `smallest` and `viewId`, which nothing needs.
  - ClinVar `stars`, `reviewStatus` and `clinvarId`, which nothing reads.

## Review findings to respect

- The menu path (`chooseColor` → `setColor`) and launch/snapshot must expand the
  same way through the one lift.
- `variant` names the VCF record in `PlacedMissense` (`clinVar.ts`), so the
  amino-acid field is `substitution`.
- `clinVar.ts:308-321` counts distinct target amino acids per residue (M→I has
  three codon routes), which is why `distinct` and not `count` reproduces
  today's number.

## State

Branch `lookup-sources` (worktree `.claude/worktrees/lookup-sources`), from
main. Design drafts:
`/tmp/claude-1001/s/719216907918/scratchpad/lookup-sources-design-full.md` (the
full, superseded proposal).
