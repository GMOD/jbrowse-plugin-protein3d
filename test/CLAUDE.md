# test

Why the gates are shaped this way: `agent-docs/reference/testing.md`.

- Wait with `waitForProteinView` after anything that opens or reloads a protein
  view, with `@jbrowse/capture`'s `waitForJBrowseReady` after a page load, and
  with its `waitForFrame` after a change to a view already open; canvas ink
  reads drawn on Mol\*'s axes gizmo before a model arrives.
- Reload the page (`openConfig`) in a leg that follows one leaving another view
  open: both waits read every display on the page, so a 1D view's failed EBI
  track fails the next leg's protein view.
- Right-click a feature with `openFeatureContextMenu`, which waits for the
  display's `featureIdUnderMouse`; a pixel offset misses the glyph row and reads
  as a broken menu.
- Assert a mapping is consistent with the transcript that arrived, not an exact
  count: hosts hand the menu different features.
- Before reading a red nightly leg as your diff, check
  `stat .test-jbrowse-nightly/index.html`: `pretest` refreshes the zip only once
  it is a week old, while CI downloads it fresh.
- Pipe a spawned process's output and print it on failure (as `setupJBrowse`
  does); a child writing to an inherited fd bypasses the console gate.
- Set `JBROWSE_PORT` to a private port when another session may run an e2e:
  protein3d's and msaview's both default to 9876, and `startJBrowseServer` kills
  whatever holds it, which reads as `ERR_CONNECTION_REFUSED` or a `page.goto`
  timeout mid-suite. Stop your own run by its id; a
  `pkill -f "vitest run test/plugin.test.ts"` kills other sessions' runs too.
- Treat a repeat of `colors every model of an NMR ensemble` recoloring 1 of 10
  as a real race, not noise.
