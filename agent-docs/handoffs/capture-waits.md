---
name: capture-waits
description:
  The e2e waits through @jbrowse/capture and the view publishes Mol*'s work as
  loading, landed 2026-12-06 and unpushed in two repos. What has to ship, in
  what order, and the gaps the work found and left.
---

# Waiting on a protein view through @jbrowse/capture

Why the waits are shaped this way: `agent-docs/reference/testing.md`, "One wait
per kind of change". The rules: `test/CLAUDE.md` and
`src/ProteinView/CLAUDE.md`.

## Where it stands

- **This repo**: local `main` from `92f619e` on is not pushed (`origin/main` is
  `7803671`). CI has not run on any of it.
- **jbrowse-components**, local `main` `5aa9382798`, one commit past
  `origin/main`, not pushed and not independently reviewed. It adds
  `data-app-view-types` to `AppReadyMarker` and `viewTypes` to capture's session
  gate (`products/jbrowse-capture/src/sessionGate.ts`).
- **Verified on ada**: this repo's typecheck, lint and 1305 tests with all 24
  e2e legs; jbrowse-components' 256 related suites and typecheck.

## To ship

- **Push this repo and watch CI.** The EBI antigen leg
  (`opens a 1D protein view of an isoform`) fails whenever EBI answers 503; that
  one is known. Any other red leg is this work.
- **Release when CI is green.** The batch holds one `feat:` (`molstarBusy`) and
  one `fix:` (`data-busy` on the UniProt loading line), so it is a minor. Read
  `git log v4.0.0..HEAD` first, as the root `CLAUDE.md` says.
- **Get the jbrowse-components commit reviewed, then push it.** Its pre-push
  hook regenerates `website/docs/jbrowse-capture.md` from the README I edited,
  and takes minutes. Other sessions commit to that `main`, so rebase before the
  push.

## After a capture release carries `viewTypes`

Both halves have to be out: a `@jbrowse/capture` release with the option, and a
nightly host that publishes `data-app-view-types`.

- Bump `@jbrowse/capture` in `package.json`. Keep `puppeteer` on the range
  capture depends on, or pnpm resolves two copies and the `Page` types split.
- In `waitForProteinView` (`test/setup.ts`), replace the wait on
  `protein-view-ready` with
  `waitForJBrowseReady(page, { viewTypes: ['ProteinView'] })`.
- Keep the `view.report` check that follows it. Capture cannot see a structure
  that failed: the view reads ready over it and shows no error box.
- Keep the wait on a view's `error` too: a view whose Mol\* never started draws
  no marker.

## Gaps found and left

- **A camera move is not published.** Mol\* runs it in `canvas3d.tick`, outside
  any task, so `molstarBusy` stays false through it. Capture's one-second hold
  covers the default 250 ms focus, but under swiftshader a focus takes about
  five seconds (`DEVELOPING.md`, "A camera check reads late"). A capture taken
  right after `applyFigure({ camera })` can still be mid-flight.
- **A failed structure is invisible to capture.** Rendering a structure's
  `error` through the host's `ErrorMessage` would publish `error-message-box`,
  which capture fails on and names.
- **The scripts keep their own waits.** `scripts/readme-figure.mjs` sleeps six
  seconds and hides the toast with CSS; `scripts/test-docs.mjs` waits on
  `PAINTED_FEATURES`. `waitForFrame` would replace both. Leave
  `scripts/host-compat-probe.mjs`: it probes hosts older than the marker capture
  needs.
- **`commitQueueSize` rarely fires.** Mol\* queues renderables only when one
  commit handles more than 100 objects over 250 ms. It is kept because it is
  what the toast shows, not because the e2e exercises it.

## Not part of this, but met on the way

- **The `name`/`kind` guard in `alignmentScaleOf`**
  (`src/ProteinView/alignmentDomains.ts`) stays. msaview 6.1 pins `colors.kind`
  and `colors.name` from react-msaview's `featureField`, where a feature's own
  attribute wins, while the contract's `kind` and `name` members are always
  derived (`jbrowse-plugin-msaview/src/MsaViewPanel/connectedDomains.ts`).
  Dropping the guard needs this view to read `fields[field]` for those two,
  which reverses the rule in `docs/per-residue-values.md`.
- **ada prints a mutative `rawReturn()` line** on stderr in
  `structurePipeline.test.ts` and `residueMarks.test.ts`, on clean `main` too,
  and the laptop does not. The root `CLAUDE.md` calls a stray console line a
  finding; nobody has looked at why the two machines differ.
- **The reference PNGs are from two machines.** `09` and `10` were reshot on
  ada. A full run there rewrites five dialog captures at about 1.5 % each.

## Running it

- `plugin-test --full` from this repo or a worktree of it runs typecheck, lint
  and every suite on ada in about two minutes; `plugin-test -- <vitest args>`
  runs a subset. It lives in `~/.local/bin`, outside the repo, and has only been
  run against ada from this repo.
- In jbrowse-components, `jb-test` and `jb-test --types`.
- One ssh attempt to ada, never a retry.
