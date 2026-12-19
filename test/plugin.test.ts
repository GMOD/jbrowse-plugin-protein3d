import path from 'node:path'

import { waitForFrame, waitForJBrowseReady } from '@jbrowse/capture'
import {
  afterAll,
  afterEach,
  beforeAll,
  describe,
  expect,
  it,
  onTestFinished,
} from 'vitest'

import {
  DATASET_CONFIG,
  DATASET_ID,
  LAUNCH_DIALOG,
  MOLSTAR_CANVAS,
  PAINTED_FEATURES,
  TRACK_ID,
  VIDEO_HARNESS_DIALOG_PADDING,
  captureScreenshot,
  checkedStructureRows,
  cleanupJBrowse,
  clickLaunch,
  clickLaunchMenuItem,
  clickMenuItem,
  clickStructureRow,
  clinVarTrackFeatures,
  closeProteinViews,
  createJBrowsePage,
  expandStructureSection,
  failRequests,
  hideRcsbEntry,
  fieldHelperText,
  flushScreenshots,
  getProteinViewState,
  hoverGenomeUntilStructureResponds,
  launchBrowser,
  launchButtonOnTop,
  openConfig,
  openFeatureContextMenu,
  openLaunchSubMenu,
  openProteinViewMenu,
  openSessionSpec,
  pageComplaintsSince,
  residueMarkCells,
  residueMarkTexts,
  setupJBrowse,
  startJBrowseServer,
  stopServer,
  structureCellsHidden,
  trackTestPageRequests,
  waitForLaunchEnabled,
  waitForStructureListPainted,
  waitForProteinView,
} from './setup'

import type { SavedCamera } from './setup'
import type { ChildProcess } from 'node:child_process'
import type { Browser, Page } from 'puppeteer'

const SCREENSHOT_DIR = path.join('test-screenshots', 'nightly')
// A failing run's captures show a broken app, so they go here instead of over
// the committed references. Gitignored; CI uploads the whole tree as artifacts.
const FAILED_SCREENSHOT_DIR = path.join('test-screenshots', 'failed', 'nightly')

function screenshot(name: string) {
  return path.join(SCREENSHOT_DIR, `${name}.png`)
}

// The locus lands on NRAS, whose AlphaFold structure (P01111) is 189 residues.
const STRUCTURE_RESIDUES = 189
const NRAS_LOC = 'chr1:114,704,469-114,716,894'
// example_data/folds/mapping.tsv lists NRAS.pdb under NRAS's one transcript
const SITE_ROW = `dataset:${DATASET_ID}:ENST00000369535.5:NRAS.pdb`
const PDB_ID_INPUT = `${LAUNCH_DIALOG} [data-testid="pdb-id-input"] input`
const GO_TO_RESIDUE_INPUT = '[role="dialog"] input[placeholder="R248"]'

function inputValue(el: Element) {
  return el instanceof HTMLInputElement ? el.value : undefined
}

function allHidden(hidden: boolean[]) {
  return hidden.length > 1 && hidden.every(Boolean)
}

describe('Protein3d Plugin E2E', () => {
  let server: ChildProcess | undefined
  let browser: Browser | undefined
  let page: Page
  let failed = false

  beforeAll(async () => {
    setupJBrowse()
    server = await startJBrowseServer()
    browser = await launchBrowser()
    page = await createJBrowsePage(browser)
    try {
      await waitForJBrowseReady(page, { timeout: 120_000 })
    } catch (error) {
      // A bundle that throws while loading error-pages the app, and every test
      // below is skipped — leave a picture of what the page looked like.
      failed = true
      await captureScreenshot(page, screenshot('00-load-failure'))
      throw error
    }
  }, 180_000)

  afterEach(ctx => {
    if (ctx.task.result?.state === 'fail') {
      failed = true
    }
  })

  afterAll(async () => {
    flushScreenshots(failed ? FAILED_SCREENSHOT_DIR : undefined)
    if (browser) {
      await browser.close()
    }
    if (server) {
      await stopServer(server)
    }
    await cleanupJBrowse()
  })

  it('evaluates the plugin bundle without error-paging the app', async () => {
    // The plugin is only registered if its module finished evaluating; a throw
    // during load or configure() takes the whole app to its error page.
    expect(
      await page.evaluate(() =>
        window.JBrowseRootModel?.pluginManager?.plugins?.some(
          p => p.name === 'ProteinViewer',
        ),
      ),
    ).toBe(true)
    expect(pageComplaintsSince()).toEqual([])
    await captureScreenshot(page, screenshot('01-jbrowse-loaded'))
  }, 30_000)

  it('renders gene features on the track', async () => {
    const painted = await page.$$(PAINTED_FEATURES)
    expect(painted.length).toBeGreaterThan(0)
    expect(pageComplaintsSince()).toEqual([])
    await captureScreenshot(page, screenshot('02-tracks-rendered'))
  }, 60_000)

  it('contributes its rows to the context menu Launch submenu', async () => {
    const items = await openFeatureContextMenu(page)
    expect(items).toContain('Launch')
    // The host's own rows, asserted alongside ours because the plugin extends
    // the display's contextMenuItems and a throw in there costs the user the
    // whole menu. Checking only for our row would read that as a missing
    // feature, and the wipeout is the worse outcome of the two.
    expect(items).toContain('Open feature details')
    expect(await openLaunchSubMenu(page)).toContain('Protein view...')
    expect(pageComplaintsSince()).toEqual([])
    await captureScreenshot(page, screenshot('03-context-menu'))
  }, 60_000)

  it('launches a protein view with the structure aligned and rendered', async () => {
    await clickLaunchMenuItem(page, 'Protein view...')
    await page.waitForSelector(LAUNCH_DIALOG, { timeout: 30_000 })
    await captureScreenshot(page, screenshot('04-protein-dialog'))

    await waitForLaunchEnabled(page)
    await waitForStructureListPainted(page)
    // the full-length AlphaFold model is checked by default, alone
    expect(await checkedStructureRows(page)).toEqual(['alphafold'])
    await captureScreenshot(page, screenshot('05-dialog-ready'))
    // the tab fits the paper, not the window, so Launch stays in view in a
    // paper the page's styles leave shorter
    const padding = await page.addStyleTag({
      content: VIDEO_HARNESS_DIALOG_PADDING,
    })
    expect(await launchButtonOnTop(page)).toBe(true)
    await padding.evaluate(el => {
      el.remove()
    })
    await clickLaunch(page)

    await waitForProteinView(page)
    // the alignment panel's UniProt rows are part of what the wait covers
    expect(await page.evaluate(() => document.body.innerText)).not.toContain(
      'Loading UniProt features',
    )
    await captureScreenshot(page, screenshot('06-protein-view'))

    const state = await getProteinViewState(page)
    expect(state.structureCount).toBe(1)
    expect(state.structureSeqLength).toBe(STRUCTURE_RESIDUES)
    expect(state.transcriptName).toMatch(/^ENST\d+/)
    expect(state.hasAlignment).toBe(true)
    // every codon of the translated transcript maps onto the genome
    expect(state.mappedGenomePositions).toBe(state.transcriptLength * 3)
    expect(state.transcriptLength).toBeGreaterThan(0)
    expect(pageComplaintsSince()).toEqual([])
  }, 240_000)

  // The plugin's reason to exist, and until now tested on no host at all: a
  // pointer on the genome lighting the residue it codes for. Both halves run
  // over host API that fails silently — `session.hovered.hoverPosition` going
  // in, the codon span coming back out — so a rename or a change of coordinate
  // base stops the feature working without throwing anything.
  //
  // Asserted as a round trip rather than against a fixed coordinate: the codon
  // the structure maps back to has to contain the base the pointer is on. In
  // goes g2p, out comes p2gCodon, so agreeing means the two are inverses on
  // real data rather than in a stub.
  it('maps a genome hover onto the residue, and that residue back onto the codon', async () => {
    const hover = await hoverGenomeUntilStructureResponds(page)
    expect(hover.structureSeqPos).toBeGreaterThanOrEqual(0)

    const locus = /^(.+):(\d+)-(\d+)$/.exec(hover.hoverGenomeLocus)
    expect(locus).not.toBeNull()
    const [, refName, start, end] = locus!
    // Deliberately not compared to hover.refName. The two name the chromosome
    // differently on purpose — the view reports the assembly's canonical `1`,
    // the locus the feature's `chr1` out of the GFF — and both consumers of
    // this string resolve aliases. That mismatch is exactly what the hover
    // bridge itself got wrong, so the coordinates are what is asserted.
    expect(refName).toBeTruthy()
    // a locString is inclusive 1-based at both ends, and the hovered base is
    // pxToBp's 1-based `coord`, so a codon spans exactly three
    expect(Number(end) - Number(start)).toBe(2)
    expect(hover.genomeCoord).toBeGreaterThanOrEqual(Number(start))
    expect(hover.genomeCoord).toBeLessThanOrEqual(Number(end))
    expect(pageComplaintsSince()).toEqual([])
  }, 120_000)

  // The 1D view aligns its transcript to the UniProt entry when it attaches,
  // through three things no unit test reaches: the plugin's afterAttach
  // running beside the genome view's own, the entry's sequence read back out
  // of the temporary assembly, and the transcript translated from a feature
  // stored on the view. NRAS's transcript is the entry, so the map is the
  // identity; another isoform's offset is pinned in linkage.test.ts.
  it('aligns a 1D protein view to its UniProt entry on the host', async () => {
    await closeProteinViews(page)
    await openFeatureContextMenu(page)
    await clickLaunchMenuItem(page, 'Protein view...')
    await page.waitForSelector(LAUNCH_DIALOG, { timeout: 30_000 })
    await waitForLaunchEnabled(page)
    await page.click(
      '[role="tabpanel"]:not([hidden]) [data-testid="protein-launch-options-button"]',
    )
    const requests = trackTestPageRequests(page)
    await page.click('[data-testid="protein-launch-option-1d"]')

    const linked = await page.waitForFunction(
      () => {
        const view = window.JBrowseSession?.views?.find(v => v.proteinLinkage)
        const map =
          view?.proteinLinkageCoordinates?.maps
            .transcriptSeqToStructureSeqPosition
        return view?.proteinLinkage && map
          ? {
              uniprotId: view.proteinLinkage.uniprotId,
              residues: Object.keys(map).length,
              first: map[0],
              last: map[188],
            }
          : false
      },
      { timeout: 90_000 },
    )
    expect(await linked.jsonValue()).toEqual({
      uniprotId: 'P01111',
      residues: STRUCTURE_RESIDUES,
      first: 0,
      last: 188,
    })
    // The launch opens the AlphaMissense track last, and each track's config
    // rides on the view under an id the view prefixes
    const opened = await page.waitForFunction(
      () => {
        const view = window.JBrowseSession?.views?.find(v => v.proteinLinkage)
        const trackIds =
          view?.tracks?.map(t => t.configuration?.trackId ?? '') ?? []
        // ClinVar opens last, after the transcript's alignment and the VCF
        return view && trackIds.some(id => id.endsWith('-ClinVar'))
          ? { viewId: view.id, trackIds }
          : false
      },
      { timeout: 90_000 },
    )
    const launched = await opened.jsonValue()
    if (!launched) {
      throw new Error('the 1D view opened no tracks')
    }
    const { viewId, trackIds } = launched
    // The dialog's "Open beside the genome view" box is ticked by default, so
    // the 1D view sits in a cell of its own, as the 3D view does
    const cells = await page.evaluate((id: string) => {
      const session = window.JBrowseSession
      const genome = session?.views?.find(v => v.type === 'LinearGenomeView')
      return {
        annotation: session?.panelContainingView?.(id)?.id,
        genome: session?.panelContainingView?.(genome?.id ?? '')?.id,
      }
    }, viewId ?? '')
    expect(cells.annotation).toBeTruthy()
    expect(cells.genome).toBeTruthy()
    expect(cells.annotation).not.toBe(cells.genome)

    const prefix = `${viewId}-P01111-`
    expect(trackIds.filter(id => !id.startsWith(prefix))).toEqual([])
    const names = trackIds.map(id => id.slice(prefix.length))
    expect(names).toEqual(
      expect.arrayContaining([
        'UniProt-features',
        'AlphaMissense-scores',
        'ClinVar',
      ]),
    )
    expect(new Set(trackIds).size).toBe(trackIds.length)

    // NRAS's transcript is its entry, so the G12 codon's calls sit at 12
    expect(await clinVarTrackFeatures(page, viewId ?? '', 'G12D')).toEqual([
      expect.objectContaining({
        start: 11,
        end: 12,
        clinvarId: expect.any(String),
      }),
    ])

    // The other tracks are still fetching and drawing when the last one
    // opens, and whatever they say belongs to this leg.
    await requests.idle(2000, 120_000)
    expect(pageComplaintsSince()).toEqual([])
    // The view stays open, and the next leg reloads the page. Closing it, even
    // idle, makes the host warn once per display that it "is no longer part of
    // a state tree" (jbrowse nightly 5.0.0-beta.11, 2026-10-08): the track's
    // config now dies with it, and something in the display still reads
    // `configuration` afterwards.
  }, 300_000)

  // The dialog's one list: RCSB's entries for the resolved UniProt entry beside
  // AlphaFold's model and complexes, sectioned by what each shows. NRAS has
  // dozens of crystals, every one with partners or ligands, so the chain
  // choice has to come out of the load. Checked together, the AlphaFold model
  // and 9BTM (NRAS with SHOC2) open in one view, 9BTM superposed onto the
  // model through its NRAS chain. A short fragment opens on its own.
  it('launches the AlphaFold model and an experimental complex together', async () => {
    // a fresh page, so the 1D view's remote tracks are not this leg's to wait on
    await openConfig(page, 'config.json')
    await waitForJBrowseReady(page, { timeout: 120_000 })
    await openFeatureContextMenu(page)
    await clickLaunchMenuItem(page, 'Protein view...')
    await page.waitForSelector(LAUNCH_DIALOG, { timeout: 30_000 })
    await waitForStructureListPainted(page)

    await expandStructureSection(page, 'fragment')
    await clickStructureRow(page, 'pdb:7ow4')
    expect(await checkedStructureRows(page)).toEqual(['pdb:7ow4'])
    await clickStructureRow(page, 'alphafold')
    await expandStructureSection(page, 'partner')
    await clickStructureRow(page, 'pdb:9btm')
    expect(await checkedStructureRows(page)).toEqual(['alphafold', 'pdb:9btm'])
    await waitForLaunchEnabled(page)
    await captureScreenshot(page, screenshot('09-structure-list-checked'))
    await clickLaunch(page)

    await waitForProteinView(page)
    await captureScreenshot(page, screenshot('10-superposed-protein-view'))

    const state = await getProteinViewState(page)
    expect(state.structureCount).toBe(2)
    expect(state.structures[0]?.url).toMatch(/AF-P01111-F1/)
    expect(state.structures[1]?.url).toMatch(/files\.rcsb\.org.*9btm/)
    // 9BTM's entity 1 is SHOC2; NRAS is entity 2
    expect(state.structures[1]?.mappedEntityId).toBe('2')
    expect(state.structures.every(s => s.hasAlignment)).toBe(true)
    expect(state.superposedCount).toBe(2)
    expect(pageComplaintsSince()).toEqual([])
  }, 300_000)

  // The declarative multi-structure launch: an AlphaFold model, the p53 core
  // bound to DNA (1TUP, three protein copies as one entity beside two DNA
  // entities) and the p53 peptide on MDM2 (1YCR, where the transcript's chain
  // is the short one). Every structure has to map to the transcript, and the
  // chain choice has to land on the p53 entity of each complex.
  it('opens several structures from one spec, each mapped to the right chain', async () => {
    await openSessionSpec(page, {
      views: [
        {
          type: 'ProteinView',
          structures: [
            { uniprotId: 'P04637' },
            // R248 by the authors' numbering; the construct starts at 94, so
            // this has to resolve to position 154 without the spec saying so
            { pdbId: '1TUP', initialResidues: { start: 248, end: 248 } },
            // two stretches of the MDM2-bound p53 peptide, residues 15-29
            {
              pdbId: '1YCR',
              initialTranscriptResidues: [
                { start: 17, end: 19 },
                { start: 22, end: 24 },
              ],
            },
          ],
          transcriptId: 'ENST00000269305.9',
          connectedView: {
            assembly: 'hg38',
            loc: 'chr17:7,668,421-7,687,550',
            tracks: [TRACK_ID],
          },
        },
      ],
    })
    // the spec's own genome view has a generated id, so the fixture's track
    // container is not what to wait for; the protein view's ready flag flips
    // once every structure has loaded and aligned
    await waitForProteinView(page)
    await captureScreenshot(page, screenshot('07-multi-structure'))

    const state = await getProteinViewState(page)
    expect(state.structures.map(s => s.hasAlignment)).toEqual([
      true,
      true,
      true,
    ])
    expect(state.structures[1]?.mappedEntityId).toBe('3')
    expect(state.structures[2]?.mappedEntityId).toBe('2')

    // The author-numbered seed resolved on the real file: 1TUP's chain is
    // numbered from 94, so R248 is position 154, and the ruler says 248.
    const hotspot = await page.evaluate(() => {
      const s = window.JBrowseSession!.views!.find(
        v => v.type === 'ProteinView',
      )!.structures![1]!
      const panel = document.querySelector('[data-structure="1TUP"]')!
      panel.scrollIntoView()
      return {
        clickedStructureRanges: s.clickedStructureRanges,
        residueNumber: s.residueNumber?.(154),
        rulerLabels: [...panel.querySelectorAll('span')]
          .map(el => el.textContent)
          .filter(t => /^\d+$/.test(t)),
      }
    })
    expect(hotspot.clickedStructureRanges).toEqual([{ start: 154, end: 155 }])
    expect(hotspot.residueNumber).toBe(248)
    expect(hotspot.rulerLabels).toContain('250')
    await captureScreenshot(page, screenshot('08-hotspot-panel'))

    // what the header shows, as data a script reads, and R248 located in
    // every numbering and back from its codon
    const located = await page.evaluate(() => {
      const view = window.JBrowseSession!.views!.find(
        v => v.type === 'ProteinView',
      )!
      const tup = view.structures![1]!
      const [r248] = tup.locateResidues!({
        residues: { start: 248, end: 248 },
      })!
      return {
        report: view.report!,
        r248,
        back: r248?.codon
          ? tup.locateGenomeRegion!(r248.codon)?.map(r => r.residue)
          : [],
      }
    })
    expect(located.report.loading).toBe(false)
    expect(located.report.notices).toEqual([])
    expect(located.report.structures[1]?.mapping).toMatchObject({
      entityId: '3',
      lowSimilarity: false,
      fusionPartnerResiduesUnmapped: 0,
    })
    // 1TUP's p53 core lies on the model by the rigid core of its transcript
    // pairs, 193 of 196 within 3 Å; 1YCR's 13-residue peptide is fit whole
    expect(located.report.structures[1]?.superposition?.method).toBe(
      'residue-core',
    )
    expect(
      located.report.structures[1]?.superposition?.pairs?.core.count,
    ).toBeGreaterThan(180)
    expect(located.report.structures[2]?.superposition?.method).toBe(
      'residue-pairs',
    )
    expect(located.r248).toMatchObject({
      position: 154,
      residue: 248,
      structureLetter: 'R',
      transcriptResidue: 248,
      transcriptLetter: 'R',
    })
    expect(located.r248!.codon!.end - located.r248!.codon!.start).toBe(3)
    expect(located.back).toEqual([248])

    // read back as the short launch it came from: each structure by its
    // source, the transcript by a name the genome view's track finds it by
    const readBack = await page.evaluate(() =>
      window.JBrowseSession!.views!.find(v => v.type === 'ProteinView')!
        .launchSpec!(),
    )
    expect(readBack.lost).toEqual([])
    expect(readBack.spec.views[0]).toMatchObject({
      type: 'ProteinView',
      transcriptId: expect.any(String),
      connectedView: { assembly: 'hg38', tracks: [TRACK_ID] },
      structures: [
        { uniprotId: 'P04637' },
        {
          pdbId: '1TUP',
          initialResidues: { start: 248, end: 248 },
          mappedEntityId: '3',
        },
        {
          pdbId: '1YCR',
          initialTranscriptResidues: [
            { start: 17, end: 19 },
            { start: 22, end: 24 },
          ],
          mappedEntityId: '2',
        },
      ],
    })
    expect(JSON.stringify(readBack.spec)).not.toContain('subfeatures')

    const peptideRuns = await page.evaluate(
      () =>
        window.JBrowseSession!.views!.find(v => v.type === 'ProteinView')!
          .structures![2]!.clickedStructureRanges,
    )
    expect(peptideRuns?.map(r => r.end - r.start)).toEqual([3, 3])

    // Hiding a structure hides every Mol* cell under it, a Re-align
    // superposes all three again from scratch, and the hidden one stays hidden
    // through it
    const superposed = () =>
      page.evaluate(
        () =>
          window.JBrowseSession!.views!.find(v => v.type === 'ProteinView')!
            .superposedCount,
      )
    await expect.poll(superposed, { timeout: 120_000 }).toBe(3)
    await page.click('button[aria-label="Hide 1TUP"]')
    await expect
      .poll(() => structureCellsHidden(page, '1TUP'), { timeout: 30_000 })
      .toSatisfy(allHidden)
    expect(await structureCellsHidden(page, 'P04637')).not.toContain(true)

    const resetTo = await page.evaluate(() => {
      const view = window.JBrowseSession!.views!.find(
        v => v.type === 'ProteinView',
      )!
      view.menuItems!().find(item => item.label === 'Re-superpose structures')!
        .onClick!()
      return view.superposedCount
    })
    expect(resetTo).toBe(0)
    await expect.poll(superposed, { timeout: 120_000 }).toBe(3)
    expect(await structureCellsHidden(page, '1TUP')).toSatisfy(allHidden)
    await waitForFrame(page)
    await captureScreenshot(page, screenshot('11-structure-hidden'))

    await page.click('button[aria-label="Show 1TUP"]')
    await expect
      .poll(() => structureCellsHidden(page, '1TUP'), { timeout: 30_000 })
      .toSatisfy(
        (hidden: boolean[]) => hidden.length > 1 && !hidden.includes(true),
      )

    expect(pageComplaintsSince()).toEqual([])
  }, 400_000)

  // A labelled session highlight is drawn over the canvas, not by Mol*, so no
  // unit test sees it reach the page: this leg is the one that does
  it('labels a session highlight on its residue in 3D', async () => {
    await openSessionSpec(page, {
      views: [
        {
          type: 'ProteinView',
          structures: [{ pdbId: '1TUP' }],
          transcriptId: 'ENST00000269305.9',
          connectedView: {
            assembly: 'hg38',
            loc: 'chr17:7,673,700-7,674,700',
            tracks: [TRACK_ID],
          },
        },
      ],
    })
    await waitForProteinView(page)
    await page.evaluate(() => {
      window.JBrowseSession!.addHighlight!({
        assemblyName: 'hg38',
        refName: 'chr17',
        start: 7674218,
        end: 7674221,
        label: 'R248',
      })
    })
    const label = await page.waitForSelector('[data-highlight-label="R248"]', {
      timeout: 60_000,
    })
    // the dot sits on the residue, inside the viewer
    const inside = await label!.evaluate(g => {
      const dot = g.querySelector('circle')!.getBoundingClientRect()
      const viewer = document
        .querySelector('[data-testid="protein-view-molstar"]')!
        .getBoundingClientRect()
      return (
        dot.left >= viewer.left &&
        dot.right <= viewer.right &&
        dot.top >= viewer.top &&
        dot.bottom <= viewer.bottom
      )
    })
    expect(inside).toBe(true)
    expect(pageComplaintsSince()).toEqual([])
  }, 300_000)

  // The variant's protein change comes from translating the host's own
  // genome under the transcript, and its highlight reaches the structure
  // through the session as a hand-added one does
  it('opens on a variant, labelled on the genome and selected in 3D', async () => {
    await openSessionSpec(page, {
      views: [
        {
          type: 'ProteinView',
          pdbId: '1TUP',
          transcriptId: 'ENST00000269305.9',
          variant: 'chr17:7674220 C>T',
          connectedView: {
            assembly: 'hg38',
            loc: 'chr17:7,673,700-7,674,700',
            tracks: [TRACK_ID],
          },
        },
      ],
    })
    await waitForProteinView(page)
    // R248Q on the genome, read on 1TUP's wild-type arginine
    await page.waitForSelector('[data-highlight-label="Arg248"]', {
      timeout: 60_000,
    })
    const placed = await page.evaluate(() => {
      const session = window.JBrowseSession!
      const view = session.views!.find(v => v.type === 'ProteinView')!
      const structure = view.structures![0]!
      return {
        highlights: [...(session.highlights ?? [])],
        clickedStructureRanges: structure.clickedStructureRanges,
        residues: structure.locateGenomeRegion!({
          refName: 'chr17',
          start: 7674219,
          end: 7674220,
        })?.map(r => r.residue),
        notices: view.report!.notices,
      }
    })
    // on the assembly's canonical name, which this host's aliases make `17`
    expect(placed.highlights).toEqual([
      {
        assemblyName: 'hg38',
        refName: '17',
        start: 7674219,
        end: 7674220,
        label: 'R248Q',
      },
    ])
    // 1TUP's chain is numbered from 94, so R248 is position 154
    expect(placed.clickedStructureRanges).toEqual([{ start: 154, end: 155 }])
    expect(placed.residues).toEqual([248])
    expect(placed.notices).toEqual([])
    expect(pageComplaintsSince()).toEqual([])
  }, 300_000)

  it('fits the whole alignment to the panel, its ruler labelled apart', async () => {
    await openSessionSpec(page, {
      views: [
        {
          type: 'ProteinView',
          pdbId: '1TUP',
          transcriptId: 'ENST00000269305.9',
          alignmentZoom: 'fit',
          connectedView: {
            assembly: 'hg38',
            loc: 'chr17:7,673,700-7,674,700',
            tracks: [TRACK_ID],
          },
        },
      ],
    })
    await waitForProteinView(page)
    await page.waitForSelector('[data-testid="alignment-rows"]', {
      timeout: 60_000,
    })
    const fitted = await page.$eval('[data-testid="alignment-rows"]', rows => {
      const scroller = rows.parentElement!
      const labels = [
        ...rows.querySelectorAll<HTMLElement>('span[style*="border-left"]'),
      ]
        .map(span => span.textContent)
        .filter(text => !!text)
      return {
        rowsWidth: rows.getBoundingClientRect().width,
        panelWidth: scroller.clientWidth,
        scrolls: scroller.scrollWidth > scroller.clientWidth,
        labels,
      }
    })
    expect(fitted.scrolls).toBe(false)
    expect(fitted.rowsWidth).toBeLessThanOrEqual(fitted.panelWidth)
    expect(fitted.labels.length).toBeGreaterThan(0)
    expect(fitted.labels.every(label => Number(label) % 50 === 0)).toBe(true)
    expect(pageComplaintsSince()).toEqual([])
  }, 300_000)

  // A declared selection is the user's to put down like a clicked one. This
  // leg is what shows Mol* reports a click on empty canvas at all; the unit
  // tests take that as given.
  it('puts a declared selection down on a click on empty canvas', async () => {
    await openSessionSpec(page, {
      views: [
        {
          type: 'ProteinView',
          structures: [
            { pdbId: '1TUP', initialResidues: { start: 248, end: 248 } },
          ],
          transcriptId: 'ENST00000269305.9',
          connectedView: {
            assembly: 'hg38',
            loc: 'chr17:7,668,421-7,687,550',
            tracks: [TRACK_ID],
          },
        },
      ],
    })
    await waitForProteinView(page)
    const ranges = () =>
      page.evaluate(() =>
        window
          .JBrowseSession!.views!.find(v => v.type === 'ProteinView')!
          .structures!.map(s => s.clickedStructureRanges),
      )
    await page.waitForFunction(
      () =>
        window
          .JBrowseSession!.views!.find(v => v.type === 'ProteinView')!
          .structures!.every(s => s.clickedStructureRanges?.length),
      { timeout: 60_000 },
    )
    expect(await ranges()).toEqual([[{ start: 154, end: 155 }]])
    const canvas = (await page.$(MOLSTAR_CANVAS))!
    const box = (await canvas.boundingBox())!
    await canvas.click({ offset: { x: 5, y: box.height / 2 } })
    await new Promise(resolve => setTimeout(resolve, 1000))
    expect(await ranges()).toEqual([[]])
    expect(pageComplaintsSince()).toEqual([])
  }, 300_000)

  // An NMR entry loads as one Mol* structure per model, and the coloring used
  // to reach only the first: on 1D3Z's ten models the other nine kept their
  // per-model colors, as if it had not applied.
  it('colors every model of an NMR ensemble', async () => {
    await openSessionSpec(page, {
      views: [
        {
          type: 'ProteinView',
          structures: [{ pdbId: '1D3Z' }],
          encoding: { color: { field: 'hydrophobicity' } },
        },
      ],
    })
    await waitForProteinView(page)
    const themes = () =>
      page.evaluate(
        () =>
          window.JBrowseSession?.views
            ?.find(v => v.type === 'ProteinView')
            ?.molstarPluginContext?.managers.structure.hierarchy.current.structures.flatMap(
              s =>
                s.components.flatMap(c =>
                  c.representations.map(
                    r => r.cell.transform.params?.colorTheme?.name,
                  ),
                ),
            ) ?? [],
      )
    await expect
      .poll(themes, { timeout: 30_000 })
      .toSatisfy(
        (names: (string | undefined)[]) =>
          names.length >= 10 && names.every(n => n === 'protein-color'),
      )
    await captureScreenshot(page, screenshot('09-nmr-ensemble'))
    expect(pageComplaintsSince()).toEqual([])
  }, 300_000)

  // The figure the protein browser's BRAF demo leans on: AlphaMissense on
  // the AlphaFold model, every residue placed, V600 among the darkest red.
  // ClinVar after it on the same model, read from NCBI's VCF under BRAF's
  // minus-strand transcript; its zeros on every uncalled residue would hide a
  // parse that stopped finding pathogenic calls.
  it('colors an AlphaFold model by AlphaMissense, then by ClinVar', async () => {
    await openSessionSpec(page, {
      views: [
        {
          type: 'ProteinView',
          structures: [{ uniprotId: 'P15056' }],
          transcriptId: 'ENST00000646891.2',
          connectedView: {
            assembly: 'hg38',
            loc: 'chr7:140,719,327-140,924,929',
            tracks: [TRACK_ID],
          },
          encoding: { color: { field: 'alphaMissense' } },
        },
      ],
    })
    await waitForProteinView(page)
    const placed = () =>
      page.evaluate(() => {
        const s = window.JBrowseSession!.views!.find(
          v => v.type === 'ProteinView',
        )!.structures![0]!
        const values = s.placedValues?.byLabelSeqId
        return {
          pending: s.variantEffectsPending,
          count: values?.size ?? 0,
          nonZero: [...(values?.values() ?? [])].filter(v => v > 0).length,
          v600: values?.get(600),
          k601: values?.get(601),
          status: s.statusMessage,
        }
      })
    await expect
      .poll(async () => (await placed()).pending, { timeout: 60_000 })
      .toBe(false)
    const alphaMissense = await placed()
    expect(alphaMissense.count).toBeGreaterThanOrEqual(760)
    expect(alphaMissense.v600).toBeGreaterThan(0.9)
    expect(alphaMissense.status).toBeUndefined()
    const themes = () =>
      page.evaluate(
        () =>
          window.JBrowseSession?.views
            ?.find(v => v.type === 'ProteinView')
            ?.molstarPluginContext?.managers.structure.hierarchy.current.structures.flatMap(
              s =>
                s.components.flatMap(c =>
                  c.representations.map(
                    r => r.cell.transform.params?.colorTheme?.name,
                  ),
                ),
            ) ?? [],
      )
    await expect
      .poll(themes, { timeout: 30_000 })
      .toSatisfy(
        (names: (string | undefined)[]) =>
          names.length > 0 && names.every(n => n === 'protein-color'),
      )
    await waitForFrame(page)
    await captureScreenshot(page, screenshot('13-alphamissense'))

    await page.evaluate(() => {
      window.JBrowseSession!.views!.find(v => v.type === 'ProteinView')!
        .setColor!({ encoding: { color: { field: 'clinvarPathogenicCount' } } })
    })
    await expect
      .poll(async () => (await placed()).pending, { timeout: 90_000 })
      .toBe(false)
    const clinVar = await placed()
    expect(clinVar.status).toBeUndefined()
    expect(clinVar.count).toBeGreaterThanOrEqual(760)
    expect(clinVar.nonZero).toBeGreaterThanOrEqual(40)
    expect(clinVar.k601).toBeGreaterThanOrEqual(1)
    await expect
      .poll(themes, { timeout: 30_000 })
      .toSatisfy(
        (names: (string | undefined)[]) =>
          names.length > 0 && names.every(n => n === 'protein-color'),
      )
    expect(pageComplaintsSince()).toEqual([])
  }, 300_000)

  it('counts a VCF track per residue, and reads a named INFO field', async () => {
    await openSessionSpec(page, {
      views: [
        {
          type: 'ProteinView',
          structures: [{ uniprotId: 'P15056' }],
          transcriptId: 'ENST00000646891.2',
          connectedView: {
            assembly: 'hg38',
            loc: 'chr7:140,719,327-140,924,929',
            tracks: [TRACK_ID],
          },
        },
      ],
    })
    await waitForProteinView(page)
    await page.evaluate(() => {
      window.JBrowseSession!.addTrackConf!({
        type: 'VariantTrack',
        trackId: 'clinvar-vcf',
        name: 'ClinVar VCF',
        assemblyNames: ['hg38'],
        adapter: {
          type: 'VcfTabixAdapter',
          uri: 'https://ftp.ncbi.nlm.nih.gov/pub/clinvar/vcf_GRCh38/clinvar.vcf.gz',
        },
      })
    })
    const setColor = (aggregate: Record<string, unknown>) =>
      page.evaluate(a => {
        window.JBrowseSession!.views!.find(v => v.type === 'ProteinView')!
          .setColor!({
          encoding: { color: { field: 'reads' } },
          transform: [
            {
              type: 'lookup',
              from: { trackId: 'clinvar-vcf' },
              ops: [{ ...a, as: 'reads' }],
            },
          ],
        })
      }, aggregate)
    const placed = () =>
      page.evaluate(() => {
        const s = window.JBrowseSession!.views!.find(
          v => v.type === 'ProteinView',
        )!.structures![0]!
        const values = [...(s.placedValues?.byLabelSeqId ?? [])]
        return {
          pending: s.variantEffectsPending,
          count: values.length,
          zero: values.filter(([, v]) => v === 0).length,
          max: Math.max(...values.map(([, v]) => v)),
          v600: s.placedValues?.byLabelSeqId.get(600),
          status: s.statusMessage,
        }
      })
    const settled = async () => {
      await expect
        .poll(async () => (await placed()).pending, { timeout: 90_000 })
        .toBe(false)
      return placed()
    }

    await setColor({ op: 'mean' })
    const unscored = await settled()
    expect(unscored.status).toMatch(
      /^Track "clinvar-vcf"'s \d+ features under this transcript carry no number in score; name the field to read in ops/,
    )
    expect(unscored.count).toBe(0)

    await setColor({ op: 'count' })
    const counted = await settled()
    expect(counted.status).toBeUndefined()
    expect(counted.count).toBeGreaterThanOrEqual(760)
    expect(counted.zero).toBeGreaterThan(0)
    expect(counted.v600).toBeGreaterThanOrEqual(1)

    await setColor({ op: 'max', field: 'INFO.AF_EXAC' })
    const frequency = await settled()
    expect(frequency.status).toBeUndefined()
    expect(frequency.count).toBeGreaterThan(0)
    expect(frequency.count).toBeLessThan(counted.count)
    expect(pageComplaintsSince()).toEqual([])
  }, 300_000)

  // TP53's canonical transcript has eleven exons, the first all 5' UTR, so
  // the initiator methionine sits in exon 2 and R248 in exon 7, the numbers
  // GENCODE gives them. The key lists all eleven, past the row palette's
  // nine on its re-lit lap, so no two share a color.
  it('colors an AlphaFold model by exon', async () => {
    await openSessionSpec(page, {
      views: [
        {
          type: 'ProteinView',
          structures: [{ uniprotId: 'P04637' }],
          transcriptId: 'ENST00000269305.9',
          connectedView: {
            assembly: 'hg38',
            loc: 'chr17:7,668,421-7,687,550',
            tracks: [TRACK_ID],
          },
          encoding: { color: { field: 'exon' } },
        },
      ],
    })
    await waitForProteinView(page)
    const themes = () =>
      page.evaluate(
        () =>
          window.JBrowseSession?.views
            ?.find(v => v.type === 'ProteinView')
            ?.molstarPluginContext?.managers.structure.hierarchy.current.structures.flatMap(
              s =>
                s.components.flatMap(c =>
                  c.representations.map(
                    r => r.cell.transform.params?.colorTheme?.name,
                  ),
                ),
            ) ?? [],
      )
    await expect
      .poll(themes, { timeout: 30_000 })
      .toSatisfy(
        (names: (string | undefined)[]) =>
          names.length > 0 && names.every(n => n === 'protein-color'),
      )
    const placed = await page.evaluate(() => {
      const s = window.JBrowseSession!.views!.find(
        v => v.type === 'ProteinView',
      )!.structures![0]!
      const exons = s.exonPlacement.placed?.byLabelSeqId
      return {
        count: exons?.size ?? 0,
        m1: exons?.get(1),
        r248: exons?.get(248),
        last: exons?.get(393),
        status: s.statusMessage,
        located: s.locateResidues!({ residues: { start: 248, end: 248 } }),
      }
    })
    expect(placed).toMatchObject({
      count: 393,
      m1: 2,
      r248: 7,
      last: 11,
    })
    expect(placed.status).toBeUndefined()
    expect(placed.located?.[0]).toMatchObject({ residue: 248, exon: 7 })
    const legend = await page.$eval('[data-testid="structure-legend"]', el =>
      [...el.children].map(child => child.textContent),
    )
    expect(legend).toEqual([
      'Exon:',
      ...Array.from({ length: 11 }, (_, i) => `Exon ${i + 1}`),
    ])
    await waitForFrame(page)
    await captureScreenshot(page, screenshot('15-exon'))
    expect(pageComplaintsSince()).toEqual([])
  }, 300_000)

  // With no transcript there is nothing to align, so the structure reads
  // hovers from its first protein chain and lets the user pick another. On
  // 1TUP the first two entities are DNA strands.
  it('opens a structure without a transcript on its protein chain, with a chain picker', async () => {
    await openSessionSpec(page, {
      views: [{ type: 'ProteinView', structures: [{ pdbId: '1TUP' }] }],
    })
    await waitForProteinView(page)
    const mapped = () =>
      page.evaluate(() => {
        const s = window.JBrowseSession!.views!.find(
          v => v.type === 'ProteinView',
        )!.structures![0]!
        return {
          entities: s.entities?.map(e => e.entityId),
          mappedEntity: s.mappedEntity?.entityId,
        }
      })
    expect(await mapped()).toEqual({
      entities: ['1', '2', '3'],
      mappedEntity: '3',
    })

    await page.click('[data-testid="protein-mapped-chain"] [role="combobox"]')
    const options = await page.$$('[role="listbox"] [role="option"]')
    expect(options).toHaveLength(3)
    await waitForFrame(page)
    await captureScreenshot(page, screenshot('12-standalone-chain-picker'))
    await options[0]!.click()
    await expect
      .poll(async () => (await mapped()).mappedEntity, { timeout: 10_000 })
      .toBe('1')
    expect(pageComplaintsSince()).toEqual([])
  }, 300_000)

  // A script composes a figure on an open view: the camera moves when it is
  // set after load, not only at load, reads back as it was set, and a mark
  // added afterwards draws. Mol* animates a camera move, which swiftshader
  // stretches to seconds, so every camera read polls.
  it('moves the camera and draws a mark a script sets after load', async () => {
    await openSessionSpec(page, {
      views: [{ type: 'ProteinView', structures: [{ pdbId: '1TUP' }] }],
    })
    await waitForProteinView(page)
    const camera = () =>
      page.evaluate(() =>
        window.JBrowseSession!.views!.find(v => v.type === 'ProteinView')!
          .currentCamera!(),
      )
    const settledCamera = async () => {
      let previous = await camera()
      await expect
        .poll(
          async () => {
            const next = await camera()
            const still = JSON.stringify(next) === JSON.stringify(previous)
            previous = next
            return still
          },
          { timeout: 30_000, interval: 1000 },
        )
        .toBe(true)
      return previous
    }
    const loaded = await settledCamera()

    // the same target seen from the opposite side, through a 25 Å slab
    const behind = loaded.target.map((t, i) => 2 * t - loaded.position[i]!)
    const wanted: SavedCamera = {
      position: [behind[0]!, behind[1]!, behind[2]!],
      target: loaded.target,
      up: loaded.up,
      radius: 25,
      mode: 'orthographic',
    }
    await page.evaluate(wanted => {
      window.JBrowseSession!.views!.find(v => v.type === 'ProteinView')!
        .applyFigure!({ camera: wanted })
    }, wanted)
    const near = (a: number[], b: number[]) =>
      a.every((v, i) => Math.abs(v - b[i]!) < 0.01)
    await expect
      .poll(async () => near((await camera()).position, wanted.position), {
        timeout: 30_000,
        interval: 500,
      })
      .toBe(true)
    const read = await settledCamera()
    expect(near(read.position, wanted.position)).toBe(true)
    expect(near(read.target, wanted.target)).toBe(true)
    expect(near(read.up, wanted.up)).toBe(true)
    expect(read.radius).toBeCloseTo(25)
    expect(read.mode).toBe('orthographic')

    await page.evaluate(() => {
      window.JBrowseSession!.views!.find(v => v.type === 'ProteinView')!
        .applyFigure!({
        marks: [
          {
            site: 'A:248',
            mark: 'sphere',
            encoding: { color: { value: '#d1007a' }, size: { value: 0.5 } },
          },
        ],
      })
    })
    await expect
      .poll(() => residueMarkCells(page), { timeout: 30_000 })
      .toSatisfy(
        ({
          atoms,
          sizeFactors,
        }: {
          atoms: number[]
          sizeFactors: (number | undefined)[]
        }) =>
          atoms.length === 1 &&
          atoms[0]! > 0 &&
          sizeFactors.length === 1 &&
          sizeFactors[0] === 0.5,
      )
    await waitForFrame(page)
    await captureScreenshot(page, screenshot('15-figure-at-runtime'))

    // a text on each residue a filter passes, all of them one representation
    await page.evaluate(() => {
      window.JBrowseSession!.views!.find(v => v.type === 'ProteinView')!
        .applyFigure!({
        marks: [
          {
            mark: 'text',
            filter: [
              { field: 'moleculeType', equal: 'protein' },
              { field: 'residue', gte: 200 },
            ],
            encoding: { text: { field: 'residueName' } },
          },
          {
            site: 'B:120',
            mark: 'text',
            encoding: { text: { value: 'B120' } },
          },
        ],
      })
    })
    await expect
      .poll(() => residueMarkTexts(page), { timeout: 30_000 })
      .toSatisfy(
        (texts: string[]) =>
          texts.length > 200 && texts.every(text => /^[A-Z]{3}$/.test(text)),
      )
    await waitForFrame(page)
    await captureScreenshot(page, screenshot('16-text-per-residue'))
    expect(pageComplaintsSince()).toEqual([])
  }, 300_000)

  // The spec resolves the transcript the way a ProteinView spec does, and
  // TP53's Δ133 isoform starts at the entry's M133, so its residue 116 is
  // R248: an index into the entry would light serine 116. Last, because the
  // view stays open (see the dialog's 1D leg).
  it('opens a 1D protein view of an isoform from a session spec', async () => {
    const requests = trackTestPageRequests(page)
    await openSessionSpec(page, {
      views: [
        {
          type: 'ProteinAnnotationView',
          uniprotId: 'P04637',
          transcriptId: 'ENST00000504937',
          connectedView: {
            assembly: 'hg38',
            loc: 'chr17:7,668,421-7,687,550',
            tracks: [TRACK_ID],
          },
        },
      ],
    })
    const linked = await page.waitForFunction(
      () => {
        const views = window.JBrowseSession?.views ?? []
        const view = views.find(v => v.proteinLinkage)
        const linkage = view?.proteinLinkage
        const map =
          view?.proteinLinkageCoordinates?.maps
            .transcriptSeqToStructureSeqPosition
        return linkage && map
          ? {
              uniprotId: linkage.uniprotId,
              connected: views.some(
                v =>
                  v.id === linkage.connectedViewId &&
                  v.type === 'LinearGenomeView',
              ),
              first: map[0],
              r248: map[115],
            }
          : false
      },
      { timeout: 120_000 },
    )
    expect(await linked.jsonValue()).toEqual({
      uniprotId: 'P04637',
      connected: true,
      first: 132,
      r248: 247,
    })

    const opened = await page.waitForFunction(
      () => {
        const view = window.JBrowseSession?.views?.find(v => v.proteinLinkage)
        const trackIds =
          view?.tracks?.map(t => t.configuration?.trackId ?? '') ?? []
        // ClinVar opens last, after the transcript's alignment and the VCF
        return view && trackIds.some(id => id.endsWith('-ClinVar'))
          ? { viewId: view.id, trackIds }
          : false
      },
      { timeout: 90_000 },
    )
    const launched = await opened.jsonValue()
    if (!launched) {
      throw new Error('the 1D view opened no tracks')
    }
    const { viewId, trackIds } = launched
    const prefix = `${viewId}-P04637-`
    expect(trackIds.filter(id => !id.startsWith(prefix))).toEqual([])
    expect(trackIds.map(id => id.slice(prefix.length))).toEqual(
      expect.arrayContaining([
        'UniProt-features',
        'ClinVar',
        'AlphaFold-confidence',
      ]),
    )
    expect(new Set(trackIds).size).toBe(trackIds.length)

    // R248Q is read off the Δ133 transcript's codon, where it is residue 116,
    // and placed on the entry's 248 through the same alignment the hover uses
    const r248q = await clinVarTrackFeatures(page, viewId ?? '', 'R248Q')
    expect(r248q).toEqual([
      expect.objectContaining({
        start: 247,
        end: 248,
        category: 'pathogenic',
        transcriptChange: 'R116Q',
      }),
    ])

    await requests.idle(2000, 120_000)
    expect(pageComplaintsSince()).toEqual([])
    // the last track opened sits below the fold; the host names each track's
    // container by view and track id
    await page.evaluate(selector => {
      document.querySelector(selector)?.scrollIntoView({ block: 'center' })
    }, `[data-testid="trackRenderingContainer-${viewId}-${viewId}-P04637-ClinVar"]`)
    await captureScreenshot(page, screenshot('14-1d-clinvar'))
  }, 300_000)

  // A site that folded its genome declares one mapping file in its config,
  // and the dialog offers the site's structure for the clicked gene, checked
  // and leading, so the launch maps it through the transcript it was folded
  // from. The dataset lives in a config of its own, so every leg above keeps
  // the AlphaFold default.
  it("offers a config dataset's structure for the gene, checked by default", async () => {
    await openConfig(page, DATASET_CONFIG)
    await waitForJBrowseReady(page, { timeout: 120_000 })
    await openFeatureContextMenu(page)
    await clickLaunchMenuItem(page, 'Protein view...')
    await page.waitForSelector(LAUNCH_DIALOG, { timeout: 30_000 })
    await waitForStructureListPainted(page)
    expect(await checkedStructureRows(page)).toEqual([SITE_ROW])
    const rowText = await page.$eval(
      `${LAUNCH_DIALOG} [data-testid="structure-row-${SITE_ROW}"]`,
      row => row.textContent,
    )
    expect(rowText).toContain('Example folds')
    expect(rowText).toContain('NRAS rank 1')
    await waitForLaunchEnabled(page)
    await captureScreenshot(page, screenshot('16-dataset-row'))
    await clickLaunch(page)

    await waitForProteinView(page)
    const state = await getProteinViewState(page)
    expect(state.structures.map(s => s.url)).toEqual([
      expect.stringMatching(/\/example_data\/folds\/NRAS\.pdb$/),
    ])
    expect(state.transcriptName).toMatch(/^ENST00000369535/)
    expect(state.hasAlignment).toBe(true)
    expect(state.mappedGenomePositions).toBe(state.transcriptLength * 3)
    expect(pageComplaintsSince()).toEqual([])
  }, 300_000)

  it("superposes AlphaFold DB's model onto the dataset's", async () => {
    await closeProteinViews(page)
    await openFeatureContextMenu(page)
    await clickLaunchMenuItem(page, 'Protein view...')
    await page.waitForSelector(LAUNCH_DIALOG, { timeout: 30_000 })
    await waitForStructureListPainted(page)
    await clickStructureRow(page, 'alphafold')
    expect(await checkedStructureRows(page)).toEqual([SITE_ROW, 'alphafold'])
    await waitForLaunchEnabled(page)
    await clickLaunch(page)

    await waitForProteinView(page)
    await captureScreenshot(page, screenshot('17-dataset-with-alphafold'))
    const state = await getProteinViewState(page)
    expect(state.structures.map(s => s.url)).toEqual([
      expect.stringMatching(/\/example_data\/folds\/NRAS\.pdb$/),
      expect.stringMatching(/AF-P01111-F1/),
    ])
    expect(state.structures.every(s => s.hasAlignment)).toBe(true)
    expect(state.superposedCount).toBe(2)
    expect(pageComplaintsSince()).toEqual([])
  }, 300_000)

  it('opens a dataset structure a session spec names by datasetId', async () => {
    await openSessionSpec(
      page,
      {
        views: [
          {
            type: 'ProteinView',
            datasetId: DATASET_ID,
            transcriptId: 'ENST00000369535',
            connectedView: {
              assembly: 'hg38',
              loc: NRAS_LOC,
              tracks: [TRACK_ID],
            },
          },
        ],
      },
      DATASET_CONFIG,
    )
    await waitForProteinView(page)
    const state = await getProteinViewState(page)
    expect(state.structures.map(s => s.url)).toEqual([
      expect.stringMatching(/\/example_data\/folds\/NRAS\.pdb$/),
    ])
    expect(state.hasAlignment).toBe(true)
    expect(state.mappedGenomePositions).toBe(state.transcriptLength * 3)
    expect(pageComplaintsSince()).toEqual([])
  }, 300_000)

  // An id typed into the dialog adds an entry the gene's listing never offers,
  // checked beside the default rather than in its place. 1CRN is crambin,
  // which RCSB files under no NRAS accession, so it can only land in the added
  // section. 9XXX stands for an id RCSB has no entry for: it was one until
  // 2026-12, so hideRcsbEntry edits it out of RCSB's answers.
  it('adds an entry by PDB ID beside the default, and launches both', async () => {
    const rcsb = await hideRcsbEntry(page, '9XXX')
    onTestFinished(() => rcsb.stop())
    await openConfig(page, 'config.json')
    await waitForJBrowseReady(page, { timeout: 120_000 })
    await openFeatureContextMenu(page)
    await clickLaunchMenuItem(page, 'Protein view...')
    await page.waitForSelector(LAUNCH_DIALOG, { timeout: 30_000 })
    await waitForStructureListPainted(page)
    await waitForLaunchEnabled(page)
    expect(await checkedStructureRows(page)).toEqual(['alphafold'])

    await page.type(PDB_ID_INPUT, '1CRN')
    await page.keyboard.press('Enter')
    await page.waitForSelector(
      `${LAUNCH_DIALOG} [data-testid="structure-section-added"] [data-testid="structure-row-pdb:1crn"]`,
      { timeout: 30_000 },
    )
    expect(await checkedStructureRows(page)).toEqual(['alphafold', 'pdb:1crn'])
    expect(await page.$eval(PDB_ID_INPUT, inputValue)).toBe('')
    // the added group is last in a long list, so the row is scrolled to
    await expect
      .poll(
        () =>
          page.$eval(
            `${LAUNCH_DIALOG} [data-testid="structure-row-pdb:1crn"]`,
            row => {
              const { left, top, width, height } = row.getBoundingClientRect()
              const hit = document.elementFromPoint(
                left + width / 2,
                top + height / 2,
              )
              return !!hit && row.contains(hit)
            },
          ),
        { timeout: 10_000 },
      )
      .toBe(true)
    await waitForLaunchEnabled(page)

    await page.type(PDB_ID_INPUT, '9XXX')
    await page.keyboard.press('Enter')
    await expect
      .poll(() => fieldHelperText(page, PDB_ID_INPUT), { timeout: 30_000 })
      .toBe('RCSB has no entry 9XXX')
    expect(
      await page.$(`${LAUNCH_DIALOG} [data-testid="structure-row-pdb:9xxx"]`),
    ).toBeNull()
    expect(await checkedStructureRows(page)).toEqual(['alphafold', 'pdb:1crn'])
    const summary = () =>
      page.$eval(
        `${LAUNCH_DIALOG} [data-testid="launch-summary"]`,
        el => el.textContent,
      )
    expect(await summary()).toBe(
      'AF-P01111-F1 + 1CRN, superposed onto AF-P01111-F1',
    )
    await waitForLaunchEnabled(page)
    // the added section is last, below the fold of a gene with dozens of rows
    await page.$eval(
      `${LAUNCH_DIALOG} [data-testid="structure-section-added"]`,
      el => {
        el.scrollIntoView({ block: 'end' })
      },
    )
    await captureScreenshot(page, screenshot('18-add-pdb-id'))

    await page.type(PDB_ID_INPUT, '1tu')
    await page.keyboard.press('Enter')
    expect(await fieldHelperText(page, PDB_ID_INPUT)).toBe(
      'Four characters beginning with a digit',
    )
    expect(await page.$eval(PDB_ID_INPUT, inputValue)).toBe('1tu')
    expect(await checkedStructureRows(page)).toEqual(['alphafold', 'pdb:1crn'])

    await clickLaunch(page)
    await waitForProteinView(page)
    const state = await getProteinViewState(page)
    expect(state.structures.map(s => s.url)).toEqual([
      expect.stringMatching(/AF-P01111-F1/),
      expect.stringMatching(/files\.rcsb\.org.*1crn/i),
    ])
    const report = await page.evaluate(() =>
      window
        .JBrowseSession!.views!.find(v => v.type === 'ProteinView')!
        .report!.structures.map(s => ({
          label: s?.label,
          loading: s?.loading,
          error: s?.error,
        })),
    )
    expect(report).toEqual([
      { label: 'AlphaFold P01111', loading: false, error: undefined },
      { label: '1CRN', loading: false, error: undefined },
    ])
    expect(pageComplaintsSince()).toEqual([])
  }, 300_000)

  // The view menu's Go to residue selects the residue, frames it and moves
  // the connected genome view onto its codon. NRAS's AlphaFold model numbers
  // from 1, so G12 is position 11.
  it('goes to a typed residue in 3D and on the genome, and says why it cannot', async () => {
    await closeProteinViews(page)
    await openFeatureContextMenu(page)
    await clickLaunchMenuItem(page, 'Protein view...')
    await page.waitForSelector(LAUNCH_DIALOG, { timeout: 30_000 })
    await waitForStructureListPainted(page)
    expect(await checkedStructureRows(page)).toEqual(['alphafold'])
    await waitForLaunchEnabled(page)
    await clickLaunch(page)
    await waitForProteinView(page)

    // away from NRAS, so landing on the codon is the dialog's doing
    await page.evaluate(() =>
      window.JBrowseSession!.views!.find(v => v.type === 'LinearGenomeView')!
        .navToLocString!('chr1:100,000,000-100,010,000'),
    )
    const g12 = () =>
      page.evaluate(() => {
        const session = window.JBrowseSession!
        const structure = session.views!.find(v => v.type === 'ProteinView')!
          .structures![0]!
        const [located] =
          structure.locateResidues!({ residues: { start: 12, end: 12 } }) ?? []
        const codon = located?.codon
        const { canonicalRefName } = structure.genomeNaming!
        const blocks =
          session.views!.find(v => v.type === 'LinearGenomeView')!.dynamicBlocks
            ?.contentBlocks ?? []
        return {
          letter: located?.structureLetter,
          selection: structure.report?.selection,
          codonInView:
            !!codon &&
            blocks.some(
              b =>
                canonicalRefName(b.refName) ===
                  canonicalRefName(codon.refName) &&
                b.start <= codon.start &&
                codon.end <= b.end,
            ),
        }
      })
    expect(await g12()).toEqual({
      letter: 'G',
      selection: [],
      codonInView: false,
    })

    const goTo = async (text: string) => {
      await openProteinViewMenu(page)
      await clickMenuItem(page, 'Go to residue...')
      await page.waitForSelector(GO_TO_RESIDUE_INPUT, { timeout: 10_000 })
      await page.type(GO_TO_RESIDUE_INPUT, text)
      await page.keyboard.press('Enter')
    }
    await goTo('G12')
    await page.waitForSelector(GO_TO_RESIDUE_INPUT, {
      hidden: true,
      timeout: 10_000,
    })
    await expect.poll(g12, { timeout: 60_000 }).toEqual({
      letter: 'G',
      selection: [{ start: 11, end: 12 }],
      codonInView: true,
    })

    await goTo('500')
    await expect
      .poll(() => fieldHelperText(page, GO_TO_RESIDUE_INPUT))
      .toBe('No residue numbered 500 in this structure')
    await page.click(GO_TO_RESIDUE_INPUT, { count: 3 })
    await page.type(GO_TO_RESIDUE_INPUT, 'R1')
    await page.keyboard.press('Enter')
    await expect
      .poll(() => fieldHelperText(page, GO_TO_RESIDUE_INPUT))
      .toBe('Residue 1 is M1, not R1')
    expect(await page.$eval(GO_TO_RESIDUE_INPUT, inputValue)).toBe('R1')
    await waitForFrame(page)
    await captureScreenshot(page, screenshot('19-go-to-residue'))

    await page.keyboard.press('Escape')
    await page.waitForSelector(GO_TO_RESIDUE_INPUT, {
      hidden: true,
      timeout: 10_000,
    })
    expect((await g12()).selection).toEqual([{ start: 11, end: 12 }])
    expect(pageComplaintsSince()).toEqual([])
  }, 300_000)

  // A source that fails leaves a line with Retry in the section it would have
  // filled, while the other sources' rows stay usable. RCSB's entry list is
  // the one POST to sequence-coordinates.rcsb.org; the page is reloaded first
  // so the dialog asks rather than reading the earlier legs' cached answer.
  it('lists the PDB entries once a failed RCSB listing is retried', async () => {
    await openConfig(page, 'config.json')
    await waitForJBrowseReady(page, { timeout: 120_000 })
    const rcsb = await failRequests(
      page,
      'https://sequence-coordinates.rcsb.org/*',
    )
    try {
      await openFeatureContextMenu(page)
      await clickLaunchMenuItem(page, 'Protein view...')
      await page.waitForSelector(LAUNCH_DIALOG, { timeout: 30_000 })
      await waitForStructureListPainted(page)
      const retry = `${LAUNCH_DIALOG} [data-testid="structure-section-alone"] [data-testid="notice-retry"]`
      await page.waitForSelector(retry, { timeout: 60_000 })
      const listed = () =>
        page.$$eval(
          `${LAUNCH_DIALOG} [data-testid^="structure-row-pdb:"]`,
          rows => rows.length,
        )
      const notice = () =>
        page.evaluate(
          dialog =>
            [
              ...document.querySelectorAll(
                `${dialog} [data-testid="structure-list"] p`,
              ),
            ]
              .map(p => p.textContent)
              .find(t => t.startsWith('RCSB did not list')),
          LAUNCH_DIALOG,
        )
      expect(await notice()).toMatch(
        /^RCSB did not list the PDB entries: HTTP 503.* from sequence-coordinates\.rcsb\.org.* Retry$/,
      )
      expect(await listed()).toBe(0)
      expect(await checkedStructureRows(page)).toEqual(['alphafold'])
      await waitForLaunchEnabled(page)
      expect(rcsb.failed.length).toBeGreaterThan(0)
      // the browser's own line for each refused request, and nothing else
      expect(pageComplaintsSince()).toEqual(
        rcsb.failed.map(() =>
          expect.stringMatching(
            /status of 503.*sequence-coordinates\.rcsb\.org/,
          ),
        ),
      )
      await captureScreenshot(page, screenshot('20-source-retry'))

      rcsb.pass()
      await page.click(retry)
      await expect.poll(listed, { timeout: 60_000 }).toBeGreaterThan(0)
      await waitForStructureListPainted(page)
      expect(await notice()).toBeUndefined()
      expect(await page.$(retry)).toBeNull()
      expect(await checkedStructureRows(page)).toEqual(['alphafold'])
      expect(pageComplaintsSince()).toEqual([])
    } finally {
      await rcsb.stop()
    }
  }, 300_000)
})
