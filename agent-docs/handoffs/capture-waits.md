---
name: capture-waits
description:
  The e2e waits through @jbrowse/capture (shipped in protein3d 4.1.0) and the
  follow-up that waits for a jbrowse-components beta carrying capture's
  `viewTypes`, with the gaps the work found and left.
---

# Waiting on a protein view through @jbrowse/capture

Why the waits are shaped this way: `agent-docs/reference/testing.md`, "One wait
per kind of change". The rules: `test/CLAUDE.md` and
`src/ProteinView/CLAUDE.md`.

## Where it stands

- **This repo** shipped the work as 4.1.0, on npm and in the plugin store.
- **jbrowse-components** `5aa9382798` (`data-app-view-types` on
  `AppReadyMarker`, `viewTypes` on capture's session gate,
  `products/jbrowse-capture/src/sessionGate.ts`) is on `origin/main` but in no
  release: `@jbrowse/capture` `5.0.0-beta.24` predates it.

## After a capture release carries `viewTypes`

Both halves have to be out: a `@jbrowse/capture` release with the option, and a
nightly host that publishes `data-app-view-types`. That means a
jbrowse-components beta past `5.0.0-beta.24`, which carries every session's
commits on its `main`, so it is cut with that repo's other work in mind.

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
