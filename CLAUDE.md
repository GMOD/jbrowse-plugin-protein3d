# jbrowse-plugin-protein3d

Opens a Mol\* protein view from a genomic feature. Rationale, measurements and
runbooks: `agent-docs/reference/`.

**Before a release or a change to what the bundle exports or imports, read
`~/src/jbrowse-plugin-list/agent-docs/plugin-repos/README.md`**: the rules every
plugin repo shares, such as never publishing a file under the frozen UMD's name.

## Writing a session or a config

- **Read `schema/*.md` before writing a ProteinView session, a session-spec
  launch or a config.json.** `ProteinView.md` lists each snapshot member with
  its type and default, `ProteinViewSpec.md` the input forms a hand-written
  session may use, and `ProteinViewLaunch.md` the `spec-` launch arguments; the
  `.schema.json` beside each validates one. `docs/models/` holds the state-model
  reference. `pnpm autogen` regenerates both with `@jbrowse/autogen` after a
  model member or its doc comment changes, and CI runs `pnpm autogen --check`.
- **Check a config.json with
  `jbrowse validate config.json --plugin-manifest schema/jbrowse-plugin-protein3d.manifest.json`.**
  `pnpm schema:manifest` rewrites the manifest from `dist` after a build, with
  jbrowse-components' generator (`JBROWSE_COMPONENTS`, default
  `~/src/jbrowse-components`).

## Where a change goes

- **Change a mapping rule in `p2s_mapper` (`~/src/gmod/p2s_mapper`)** and test
  it there: the aligner, coordinate maps, chain choice, sequence extraction,
  `structureFormat` and the RCSB/AlphaFold/UniProt lookups. This repo keeps what
  needs a JBrowse `Feature`, a session or a Mol\* plugin.

## Coordinates

- `pxToBp(...).coord` is **1-based**; take `coord0` (on every supported host) or
  subtract 1 for a 0-based base. `bpToPx({coord})` takes 0-based interbase, and
  `navToLocString` parses a 1-based locString.
- `g2p`, `p2g`, `p2gCodon` and `getCodonRanges` are 0-based interbase,
  half-open. Every stored or computed residue coordinate is a 0-based position.
- **`auth_seq_id` is display-only** (ruler, hover line), read through
  `residueNumber()`; Mol\* is addressed by `label_seq_id` through
  `Entity.seqIds`. `docs/how-it-works.md` maps the four numberings.
- **Compare a genome hover's refName through `assemblyNaming`**
  (`src/ProteinView/util.ts`), built from the connected view's assembly, and
  gate on its `assemblyName`: `session.hovered` carries the assembly's canonical
  name (`1`) while a transcript's `g2p` keys on the annotation file's (`chr1`),
  and a raw comparison lights nothing with no error.

## State models

- **Reach a sibling view or action through `self`, never `this`.** An extension
  captures a view (`const superX = self.x`) and calls it detached, so `this` is
  undefined; a unit test calling `model.x()` supplies the receiver and stays
  green. Define the getter in an earlier `.views()` block when TypeScript's
  circular inference complains, and call a capture as `superX.call(self)`.

## Checking in a browser

- **Serve a local build through CDP `Fetch.enable` scoped to
  `*jbrowse-plugin-protein3d*`** (copy `serveCandidateBundle` from
  `scripts/check-demos.mjs`). `setRequestInterception(true)` leaves the host on
  an empty session with a clean console.
- **Probe AlphaFold DB with a browser user agent** (`curl -A Mozilla/5.0`): its
  `/files/` 403s any agent containing `curl`, which reads as an outage.
- Keep vitest's console unsilenced: the suite is quiet because every line it
  used to print is gone or expected by name, so a stray line is a finding.

## Installs

- **When `tsc` cannot resolve `@jbrowse/*` after an install, check the release's
  age before the diff**: pnpm's `minimumReleaseAge` holds a new release back
  while the install reports "Already up to date"
  (`agent-docs/reference/local-build.md`).
- Commit a `pnpm-workspace.yaml` that an install changed: pnpm appends a
  `minimumReleaseAgeExclude` pin for a too-new direct dependency.
- **Give a worktree its own `pnpm install`, never a symlink to this checkout's
  `node_modules`.** Any `pnpm` script there installs first and repoints this
  checkout's packages into the worktree, so removing it breaks them all with no
  error until something resolves one.
