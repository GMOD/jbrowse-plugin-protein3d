---
name: capture-wait-gaps
description:
  What @jbrowse/capture still cannot see in a protein view (a camera move, a
  failed structure) and the two scripts that keep their own waits.
---

Why the waits are shaped this way: `agent-docs/reference/testing.md`, "One wait
per kind of change".

- **A camera move is not published.** Mol\* runs it in `canvas3d.tick`, outside
  any task, so `molstarBusy` stays false through it. Capture's one-second hold
  covers the default 250 ms focus, but under swiftshader a focus takes about
  five seconds (`DEVELOPING.md`, "A camera check reads late"). A capture taken
  right after `applyFigure({ camera })` can still be mid-flight.
- **A failed structure is invisible to capture.** The view reads ready over it
  and draws no error box, so `waitForProteinView` reads `view.report` after
  capture. Rendering a structure's `error` through the host's `ErrorMessage`
  would publish `error-message-box`, which capture fails on and names, and the
  report check could go.
- **The scripts keep their own waits.** `scripts/readme-figure.mjs` sleeps six
  seconds and hides the toast with CSS; `scripts/test-docs.mjs` waits on
  `PAINTED_FEATURES`. `waitForJBrowseReady` with `viewTypes` and `waitForFrame`
  would replace both. Leave `scripts/host-compat-probe.mjs`: it probes hosts
  older than the marker capture needs.
- **`commitQueueSize` rarely fires.** Mol\* queues renderables only when one
  commit handles more than 100 objects over 250 ms. It is kept because it is
  what the toast shows, not because the e2e exercises it.
