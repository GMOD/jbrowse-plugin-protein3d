# Why the test gates are shaped this way

The commands are in `DEVELOPING.md`; the rules are in the root `CLAUDE.md` and
`test/CLAUDE.md`. This page is the reasoning.

## The console is asserted, not ignored

- **Unit tests** fail on a `[jbrowse <family> contract]` console line or an
  exception MobX swallowed out of an `autorun` (`test/contractGate.setup.ts`
  installs display-kit's gate). Arming it found the structure tests' stub parent
  had no `color`, so the variant-effect autorun threw on every pass in 65 tests
  while the suite stayed green. A test that provokes a report on purpose takes
  it with `takeContractReports()`.
- **The e2e** asserts `pageComplaintsSince()` empty on every leg. A console line
  is the only place several host incompatibilities have appeared: a bundle
  resolving a re-export the host dropped, a menu contribution throwing inside an
  ErrorBoundary. A `silent: 'passed-only'` once hid a deprecation warning for an
  afternoon.
- `GPU_NOISE` in `scripts/browserConsole.mjs`, shared with `host-compat` and
  `check-demos`, is the one list of what the page may say. It tracks
  `products/jbrowse-capture/src/browser.ts` in jbrowse-components, and a real
  GPU failure (`context LOST`, `GL error`) is not noise.

## `host-compat` measured nothing for a while, twice

- **Intercepting every request.** `page.setRequestInterception(true)` routes the
  whole page through node; the hosts booted the config and sat on "Select a view
  to launch" with `session.views` empty and no console message, while the same
  url in a plain browser opened both views. It printed `ok` because no views
  meant the probe excused `viewReady`. Interception is now scoped to
  `*jbrowse-plugin-protein3d*` through CDP `Fetch.enable` patterns, and an
  unapplied spec fails.
- **`--use-gl=swiftshader` without `--enable-unsafe-swiftshader`** is worse than
  no flag: Chrome deprecated the automatic fallback, so Mol\* got no WebGL
  context on any host, and every run still said `ok` because `viewReady` reads
  load and alignment, not paint. The probe uses
  `--no-sandbox --disable-setuid-sandbox`; a missing context is a console error,
  which now fails.

`host-compat` right-clicks a gene because booting the bundle proves only that it
evaluates, and the declarative launch enters through `LaunchView-ProteinView`.
It asserts the menu carries the host's own rows as well as ours: a plugin that
throws while contributing takes the whole menu down, and asserting only on our
row calls that a missing feature.

## One wait per kind of change

The e2e waits the way a capture of any JBrowse page does, through
`@jbrowse/capture`'s `waitForJBrowseReady`: the host's `[data-app-phase]` marker
held ready for a second, which reads every view's `showLoading` (a protein
view's is `showLoading.ts`), no `data-busy` loading line on the page, every
display painted and no error on screen. A timeout names what was still loading.

- `waitForProteinView` passes `viewTypes: ['ProteinView']`. The app's marker
  still reads ready from before a launch until the view is added, so a count of
  views or the phase alone cannot be what a click waits on; the marker's
  `data-app-view-types` can.
- A view's `error` is drawn in the host's error box, which capture fails on and
  names. A failed structure draws none and the marker reads ready over it, so
  `waitForProteinView` reads the view's `report` after.
- The settle that follows reads the whole page, as a capture must. A leg after
  the 1D legs therefore reloads: their view stays open with EBI-fed tracks, and
  one of those failing would fail the next leg's protein view.
- The canvas ink it reads last proves Mol\* has a drawing context, not that a
  structure is in it: the axes gizmo alone passes the threshold. Used as the
  wait, it let the first leg read a structure of 0 residues on a slow AlphaFold
  download (2026-12-05).
- After a change to a view already open (a recolor, a hidden structure, a camera
  move), `waitForFrame` is the same settle without the session gate. Its
  one-second hold is what covers a camera move and a visibility change, which
  Mol\* runs outside any task. The view's `showLoading` adds `molstarBusy`: a
  task Mol\* reports, which it does once one has run 250 ms, or renderables left
  to commit, as its toast over the canvas narrates. Before that the harness read
  the toast's text.
- A reader of the marker with no hold (`protein-view-ready`, `report.loading`)
  can therefore still land inside a camera transition or the first 250 ms of a
  task.

## The e2e and its nightly

- `openFeatureContextMenu` hovers across the track container until the display
  reports `featureIdUnderMouse`, then right-clicks that point. The previous
  version right-clicked a constant 10px below the container top, landed one
  pixel past the 10px glyph row, and read exactly like a broken menu.
- The menu resolves the gene with
  `fetchFullFeature(parentId, displayedRegionIndex)`, which re-queries the
  adapter for every CDS record. A 40aa NRAS translation (one CDS of four) came
  from `gff-nostream` 3.0.6–3.0.9 keying GENCODE's shared CDS `ID`, on
  jbrowse-components main from 2026-05-19 to 2026-06-01; seeing it today means a
  stale nightly zip.
- `jbrowse create --nightly` fetches a zip rebuilt without notice, and `pretest`
  (`scripts/ensure-nightly.mjs`) refreshes `.test-jbrowse-nightly` once it is a
  week old. `rm -rf` and recreate to reproduce CI; `curl -sI` the zip url to
  date what CI got, since it has flipped mid-run.
- EBI's proteins API refuses a `HeadlessChrome` user agent with no response at
  all, which the page reports as a CORS failure. The same fetch returns 200
  under an ordinary user agent.

## What a unit test can instantiate

`model.ts` instantiates under vitest with `getSession` mocked (`model.test.ts`).
Test the pure pieces first: each is a factory over a narrow host interface
(`structureLoader`, `structureSuperposer`, `lociChannel`, `frameSelection`,
`connectedHover`, `viewInteractions`, `storedSettings`) that takes observables
or a small MST stand-in. `structureModel` instantiates inside a `types.array`
under a stub parent (`structureModel.test.ts`), with real Mol\* structures from
`test_data/molstarStructure.ts` rather than cast fakes.

AlphaFold's `/api/sequence/summary` nests hits under `structures[].summary` and
its first p53 hit is another species, which is why sequence search gave way to
Foldseek. For what a session does on a hosted release, see `DEVELOPING.md`.
