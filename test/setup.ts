import { type ChildProcess, execSync, spawn } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'

import { waitForJBrowseReady } from '@jbrowse/capture'
import { PNG } from 'pngjs'
import { launch } from 'puppeteer'

import {
  isBrowserConsoleNoise,
  withResourceUrl,
} from '../scripts/browserConsole.mjs'
import { trackPageRequests } from '../scripts/pageRequests.mjs'
import { saveStableScreenshot } from '../scripts/pngSnapshot.mjs'

import type { Browser, Page } from 'puppeteer'

export const JBROWSE_PORT = Number(process.env.JBROWSE_PORT ?? 9876)
export const VIEW_ID = 'test_lgv'
export const TRACK_ID = 'gencode.v44.annotation.sorted.gff3'
// the test config plus a dataset of the site's own structures, served from
// example_data/folds beside it, so only the legs that open it see the dataset
export const DATASET_CONFIG = 'datasets_config.json'
export const DATASET_ID = 'example-folds'

const TRACK_CONTAINER = `[data-testid="trackRenderingContainer-${VIEW_ID}-${TRACK_ID}"]`

const TEST_JBROWSE_DIR = path.join(process.cwd(), '.test-jbrowse-nightly')

// The structure and its genome<->protein mapping live on the session, so the
// tests can assert on what was actually loaded rather than on DOM shape.
interface ProteinViewStructure {
  hoverPosition?: { structureSeqPos: number; source: string }
  hoverGenomeLocus?: string
  pairwiseAlignment?: unknown
  userProvidedTranscriptSequence?: string
  feature?: { name?: string; id?: string }
  genomeToTranscriptSeqMapping?: {
    g2p: Record<string, number>
    refName: string
  }
  mappedEntityId?: string
  url?: string
  clickedStructureRanges?: { start: number; end: number }[]
  residueNumber?: (pos: number) => number
  label?: string
  show?: boolean
  molstarStructures?: unknown[]
  entities?: { entityId: string; seq: string }[]
  mappedEntity?: { entityId: string; chains: string[] }
  placedValues?: { byLabelSeqId: Map<number, number> }
  exonPlacement: { placed?: { byLabelSeqId: Map<number, number> } }
  variantEffectsPending?: boolean
  statusMessage?: string
  report?: {
    label?: string
    loading?: boolean
    error?: string
    selection?: { start: number; end: number }[]
    mapping?: {
      entityId: string
      chains: string[]
      identical: number
      lowSimilarity: boolean
      fusionPartnerResiduesUnmapped: number
    }
    superposition?: { method: string; pairs?: { core: { count: number } } }
  }
  genomeNaming?: { canonicalRefName: (refName: string) => string }
  locateResidues?: (target: {
    residues: { start: number; end: number }
  }) => ResidueLocation[] | undefined
  locateGenomeRegion?: (region: GenomeSpan) => ResidueLocation[] | undefined
}
interface SessionHighlight {
  assemblyName: string
  refName: string
  start: number
  end: number
  label?: string
}
interface GenomeSpan {
  refName: string
  start: number
  end: number
}
interface ResidueLocation {
  position?: number
  residue?: number
  structureLetter?: string
  transcriptResidue?: number
  transcriptLetter?: string
  codon?: GenomeSpan
  locus?: string
  exon?: number
}
interface MolstarCell {
  transform: {
    ref: string
    parent: string
    tags?: string[]
    params?: {
      type?: {
        name?: string
        params?: { sizeFactor?: number; texts?: [number, string][] }
      }
    }
  }
  obj?: { type: { name: string }; data?: { elementCount?: number } }
  state: { isHidden?: boolean }
}
type Triple = [number, number, number]
export interface SavedCamera {
  position: Triple
  target: Triple
  up: Triple
  radius?: number
  mode?: 'perspective' | 'orthographic'
}

interface WorkspaceTab {
  id: string
  viewIds: string[]
}

interface SessionView {
  id?: string
  type: string
  proteinLinkage?: { uniprotId: string; connectedViewId: string }
  proteinLinkageCoordinates?: {
    maps: { transcriptSeqToStructureSeqPosition: Record<string, number> }
  }
  structures?: ProteinViewStructure[]
  report?: {
    loading: boolean
    error?: string
    notices: string[]
    structures: ProteinViewStructure['report'][]
  }
  superposedCount?: number
  launchSpec?: () => Promise<{
    spec: { views: Record<string, unknown>[] }
    lost: string[]
  }>
  setColor?: (color: unknown) => void
  applyFigure?: (figure: { camera?: SavedCamera; marks?: object[] }) => void
  currentCamera?: () => SavedCamera
  marks?: object[]
  menuItems?: () => { label?: string; onClick?: () => void }[]
  dynamicBlocks?: { contentBlocks: GenomeSpan[] }
  navToLocString?: (locString: string) => Promise<void>
  tracks?: {
    configuration?: {
      trackId?: string
      // an inline (FromConfigAdapter) track's features, a frozen config slot
      adapter?: { features?: unknown }
    }
    displays?: { featureIdUnderMouse?: string }[]
  }[]
  molstarPluginContext?: {
    helpers: {
      substructureParent: {
        get: (structure: unknown) => MolstarCell | undefined
      }
    }
    state: {
      data: {
        cells: Map<string, MolstarCell>
        tree: {
          children: {
            get: (ref: string) => {
              forEach: (fn: (ref: string) => void) => void
            }
          }
        }
      }
    }
    managers: {
      structure: {
        hierarchy: {
          current: {
            structures: {
              components: {
                representations: {
                  cell: {
                    transform: { params?: { colorTheme?: { name: string } } }
                  }
                }[]
              }[]
            }[]
          }
        }
      }
    }
  }
}
declare global {
  interface Window {
    JBrowseSession?: {
      views?: SessionView[]
      removeView?: (view: SessionView) => void
      tabContainingView?: (viewId: string) => { tab: WorkspaceTab } | undefined
      panelContainingView?: (viewId: string) => { id: string } | undefined
      findTab?: (tabId: string) => { tab: WorkspaceTab } | undefined
      closeTab?: (tabId: string) => void
      addTrackConf?: (conf: Record<string, unknown>) => unknown
      hovered?: { hoverPosition?: { coord: number; refName: string } }
      highlights?: SessionHighlight[]
      addHighlight?: (highlight: SessionHighlight) => void
    }
    JBrowseRootModel?: { pluginManager?: { plugins?: { name: string }[] } }
  }
}

/**
 * Set up a local JBrowse instance for testing.
 * Assumes `jbrowse create .test-jbrowse-nightly` was already run by the pretest
 * script.
 */
export function setupJBrowse() {
  if (!fs.existsSync(TEST_JBROWSE_DIR)) {
    throw new Error(
      `JBrowse directory not found at ${TEST_JBROWSE_DIR}. ` +
        'Run: node scripts/ensure-nightly.mjs',
    )
  }

  // Build the plugin bundle (uses build:bundle to skip type checking for faster iteration)
  // Set SKIP_BUILD=1 to skip if dist already exists
  const distDir = path.join(process.cwd(), 'dist')
  const skipBuild =
    process.env.SKIP_BUILD === '1' || process.env.SKIP_BUILD === 'true'

  if (!skipBuild || !fs.existsSync(distDir)) {
    fs.rmSync(distDir, { recursive: true, force: true })
    // Piped rather than inherited: a build that works has nothing to say, and
    // its banner would be the loudest thing in a green run.
    try {
      execSync('npm run build:bundle', {
        cwd: process.cwd(),
        stdio: 'pipe',
        timeout: 120_000,
      })
    } catch (e) {
      const { stdout, stderr } = e as { stdout?: Buffer; stderr?: Buffer }
      console.error(`${stdout ?? ''}${stderr ?? ''}`)
      throw e
    }
  }

  const testConfig = createTestConfig()
  fs.writeFileSync(
    path.join(TEST_JBROWSE_DIR, 'config.json'),
    JSON.stringify(testConfig, null, 2),
  )
  fs.writeFileSync(
    path.join(TEST_JBROWSE_DIR, DATASET_CONFIG),
    JSON.stringify(
      {
        ...testConfig,
        protein3d: {
          datasets: [
            {
              datasetId: DATASET_ID,
              name: 'Example folds',
              description: 'NRAS and KRAS, from example_data/folds',
              // relative to this config, as a site would write it
              mappingLocation: { uri: 'example_data/folds/mapping.tsv' },
            },
          ],
        },
      },
      null,
      2,
    ),
  )
  const foldsDir = path.join(TEST_JBROWSE_DIR, 'example_data', 'folds')
  fs.rmSync(foldsDir, { recursive: true, force: true })
  fs.cpSync(path.join(process.cwd(), 'example_data', 'folds'), foldsDir, {
    recursive: true,
  })

  // Copy the plugin dist to JBrowse directory
  const pluginDir = path.join(TEST_JBROWSE_DIR, 'plugin')
  fs.rmSync(pluginDir, { recursive: true, force: true })
  fs.mkdirSync(pluginDir, { recursive: true })
  fs.cpSync(distDir, pluginDir, { recursive: true })
}

function createTestConfig() {
  return {
    // the host reports a session's activity as its tab hides, and the
    // headless browser's request fails with a console warning
    configuration: { disableAnalytics: true },
    plugins: [
      {
        name: 'Protein3d',
        esmUrl: `http://localhost:${JBROWSE_PORT}/plugin/jbrowse-plugin-protein3d.esm.js`,
      },
    ],
    assemblies: [
      {
        name: 'hg38',
        aliases: ['GRCh38'],
        sequence: {
          type: 'ReferenceSequenceTrack',
          trackId: 'P6R5xbRqRr',
          adapter: {
            type: 'BgzipFastaAdapter',
            uri: 'https://jbrowse.org/genomes/GRCh38/fasta/hg38.prefix.fa.gz',
          },
        },
        refNameAliases: {
          adapter: {
            type: 'RefNameAliasAdapter',
            uri: 'https://s3.amazonaws.com/jbrowse.org/genomes/GRCh38/hg38_aliases.txt',
          },
        },
      },
    ],
    tracks: [
      {
        type: 'FeatureTrack',
        trackId: TRACK_ID,
        name: 'GENCODE v44',
        category: ['Annotation'],
        adapter: {
          type: 'Gff3TabixAdapter',
          uri: 'https://jbrowse.org/demos/app/gencode.v44.annotation.sorted.gff3.gz',
        },
        assemblyNames: ['hg38'],
      },
    ],
    defaultSession: {
      name: 'Test session',
      views: [
        {
          id: VIEW_ID,
          type: 'LinearGenomeView',
          loc: 'chr1:114,704,469-114,716,894',
          assembly: 'hg38',
          tracks: [TRACK_ID],
        },
      ],
    },
  }
}

let jbrowseServer: ChildProcess | undefined

function killProcessOnPort(port: number): void {
  try {
    // Find and kill any process using the port
    execSync(`lsof -ti:${port} | xargs -r kill -9 2>/dev/null || true`, {
      stdio: 'ignore',
    })
  } catch {
    // Ignore errors - port might not be in use
  }
}

function signalServer(proc: ChildProcess, signal: NodeJS.Signals) {
  if (proc.pid !== undefined) {
    try {
      process.kill(-proc.pid, signal)
    } catch {}
  }
}

const WORKER_STOPS = ['SIGINT', 'SIGTERM', 'SIGHUP'] as const

// The server's own process group keeps a terminal's Ctrl-C from reaching it,
// so the test process passes a stop on before it dies of it
function stopWithTestProcess(proc: ChildProcess) {
  const forward = (signal: NodeJS.Signals) => {
    signalServer(proc, 'SIGTERM')
    process.kill(process.pid, signal)
  }
  for (const signal of WORKER_STOPS) {
    process.once(signal, forward)
  }
  proc.once('exit', () => {
    for (const signal of WORKER_STOPS) {
      process.off(signal, forward)
    }
  })
}

export async function startJBrowseServer(): Promise<ChildProcess> {
  // Kill any existing process on the port
  killProcessOnPort(JBROWSE_PORT)

  return new Promise((resolve, reject) => {
    const proc = spawn(
      'npx',
      ['serve', '-p', String(JBROWSE_PORT), '-s', TEST_JBROWSE_DIR],
      // npx starts serve as its own child, so the server is signalled as a group
      { stdio: ['ignore', 'pipe', 'pipe'], detached: true },
    )
    stopWithTestProcess(proc)

    const timeout = setTimeout(() => {
      signalServer(proc, 'SIGTERM')
      reject(new Error(`Server did not start within 30000ms`))
    }, 30_000)

    const onData = (data: Buffer) => {
      const str = data.toString()

      // Extract port from message like "Accepting connections at http://localhost:9876"
      const match = /Accepting connections at http:\/\/localhost:(\d+)/.exec(
        str,
      )
      if (match) {
        const actualPort = Number.parseInt(match[1]!, 10)
        if (actualPort !== JBROWSE_PORT) {
          clearTimeout(timeout)
          signalServer(proc, 'SIGTERM')
          reject(
            new Error(
              `Server started on wrong port ${actualPort}, expected ${JBROWSE_PORT}`,
            ),
          )
          return
        }

        clearTimeout(timeout)
        jbrowseServer = proc

        // Give server a moment to be fully ready, then resolve
        setTimeout(() => {
          resolve(proc)
        }, 500)
      }
    }

    proc.stdout.on('data', onData)
    proc.stderr.on('data', onData)

    proc.on('error', err => {
      clearTimeout(timeout)
      reject(err)
    })

    proc.on('exit', code => {
      if (code !== 0 && code !== null) {
        clearTimeout(timeout)
        reject(new Error(`Server exited with code ${code}`))
      }
    })
  })
}

export async function stopServer(proc: ChildProcess): Promise<void> {
  return new Promise(resolve => {
    // `killed` says a signal was sent, not that the process went away
    const exited = () => proc.exitCode !== null || proc.signalCode !== null
    if (exited()) {
      resolve()
      return
    }
    const escalate = setTimeout(() => {
      signalServer(proc, 'SIGKILL')
      resolve()
    }, 5000)
    proc.on('close', () => {
      clearTimeout(escalate)
      resolve()
    })
    signalServer(proc, 'SIGTERM')
  })
}

export async function cleanupJBrowse(): Promise<void> {
  if (jbrowseServer) {
    await stopServer(jbrowseServer)
  }
}

// EBI's proteins API, since dropped, answered `HeadlessChrome` with no response
// at all (2026-10-08), which the page reported as a CORS failure; the suite
// still presents as a browser, against the next host that screens agents. Set
// at launch rather than on the page, so the RPC worker's fetches carry it too.
const USER_AGENT =
  'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36'

export async function launchBrowser(headless = true): Promise<Browser> {
  return launch({
    headless,
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      // Chrome 160 no longer falls back to software WebGL on a machine with
      // no GPU unless asked, and every Mol* canvas then fails to start
      '--enable-unsafe-swiftshader',
      `--user-agent=${USER_AGENT}`,
    ],
  })
}

/** {@link trackPageRequests} over this server's host, minus its static chunks */
export function trackTestPageRequests(page: Page) {
  return trackPageRequests(page, `http://localhost:${JBROWSE_PORT}/static/`)
}

// Everything the page said that the list above does not excuse: uncaught
// exceptions, console errors, console warnings.
const pageComplaints: string[] = []

function complain(text: string) {
  if (!isBrowserConsoleNoise(text)) {
    pageComplaints.push(text)
  }
}

// Drains, so each test reports what it provoked rather than inheriting an
// earlier test's complaint and failing six times over one cause.
export function pageComplaintsSince(): string[] {
  return pageComplaints.splice(0)
}

export async function createJBrowsePage(browser: Browser): Promise<Page> {
  const page = await browser.newPage()
  await page.setViewport({ width: 1280, height: 900 })
  pageComplaints.length = 0

  page.on('console', msg => {
    if (msg.type() === 'error' || msg.type() === 'warn') {
      complain(`[browser ${msg.type()}] ${withResourceUrl(msg)}`)
    }
  })

  // puppeteer types this `unknown`, and it is: reading `.message` off whatever
  // arrives would silently report `undefined` for a non-Error throw, in the one
  // handler that exists to catch the worst thing the page can do.
  page.on('pageerror', (err: unknown) => {
    complain(
      `[browser page error] ${err instanceof Error ? err.message : String(err)}`,
    )
  })

  // Third-party beacons fail in a sandboxed run and say nothing about the
  // plugin; a request the app itself made is a different matter.
  page.on('requestfailed', request => {
    const url = request.url()
    if (url.startsWith(`http://localhost:${JBROWSE_PORT}/`)) {
      complain(`[request failed] ${url}: ${request.failure()?.errorText}`)
    }
  })

  await page.goto(`http://localhost:${JBROWSE_PORT}/`, {
    waitUntil: 'networkidle2',
    timeout: 60_000,
  })

  return page
}

// Captures are held in memory and written by flushScreenshots at the end of the
// run. The PNGs under test-screenshots/ are committed references: a failing run
// captures a broken app, so those captures must not overwrite them.
const captures: { filePath: string; buffer: Uint8Array }[] = []

export async function captureScreenshot(
  page: Page,
  filePath: string,
): Promise<void> {
  captures.push({ filePath, buffer: await page.screenshot() })
}

export function flushScreenshots(redirectDir?: string): void {
  for (const { filePath, buffer } of captures.splice(0)) {
    saveStableScreenshot(
      buffer,
      redirectDir ? path.join(redirectDir, path.basename(filePath)) : filePath,
    )
  }
}

async function explainTimeout(
  wait: Promise<unknown>,
  what: string,
  state: () => Promise<unknown>,
) {
  try {
    await wait
  } catch (cause) {
    const found = await state().catch(() => 'the page could not be read')
    throw new Error(`${what}: ${JSON.stringify(found)}`, { cause })
  }
}

// `data-display-drawn` is "something has been drawn"; `ready` alone is reachable
// before anything is drawn.
export const PAINTED_FEATURES =
  '[data-display-drawn="true"][data-display-phase="ready"]'

async function readMenuItems(page: Page, timeout = 2000): Promise<string[]> {
  const deadline = Date.now() + timeout
  let items: string[] = []
  while (Date.now() < deadline && items.length === 0) {
    items = await page.$$eval('[role="menuitem"]', els =>
      els.map(el => el.textContent),
    )
    if (items.length === 0) {
      await new Promise(r => setTimeout(r, 200))
    }
  }
  return items
}

// Where a feature is, according to the host rather than to us. Hovering sets
// `featureIdUnderMouse` on the display on every host under test, and it is the
// same hit test the right-click itself runs, so a point that answers here is a
// point whose context menu is the feature's.
//
// Nothing about the glyph's placement is written down here on purpose. The
// previous version right-clicked a hardcoded 10px below the track container,
// which stopped landing on a 10px-tall glyph the moment the row moved by two
// pixels, and reported it as "no context menu" -- a layout change wearing the
// costume of a broken menu.
// Scrolled into view first, and measured after: once a protein view is open the
// genome view can sit above the fold, and every mouse move would land outside
// the window, reading as "the host has no features".
async function findFeature(page: Page) {
  const box = await page.$eval(TRACK_CONTAINER, el => {
    el.scrollIntoView({ block: 'center' })
    const { left, right, top, bottom } = el.getBoundingClientRect()
    return { left, right, top, bottom }
  })
  for (let y = box.top + 1; y < box.bottom; y += 2) {
    for (const fraction of [0.5, 0.35, 0.65, 0.2, 0.8]) {
      const x = box.left + (box.right - box.left) * fraction
      await page.mouse.move(x, y)
      const featureId = await page.evaluate(
        () =>
          window.JBrowseSession?.views?.find(v => v.type === 'LinearGenomeView')
            ?.tracks?.[0]?.displays?.[0]?.featureIdUnderMouse,
      )
      if (featureId) {
        return { x, y, featureId }
      }
    }
  }
  throw new Error(
    `the host reported no feature anywhere in the track container ${JSON.stringify(box)}`,
  )
}

/**
 * Right-click a feature and return the context menu's items.
 */
export async function openFeatureContextMenu(page: Page): Promise<string[]> {
  const { x, y, featureId } = await findFeature(page)
  await page.mouse.click(x, y, { button: 'right' })
  const items = await readMenuItems(page)
  if (items.length === 0) {
    // The host put a feature here and then opened nothing, so this is a broken
    // menu rather than a missed click. A plugin can cause it: the menu builds
    // inside an ErrorBoundary, so anything thrown while assembling the items
    // leaves the user with no menu at all.
    throw new Error(
      `right-clicking feature ${featureId} at (${x.toFixed(0)}, ${y.toFixed(0)}) opened no menu`,
    )
  }
  return items
}

// Hover the genome track until the structure answers, and report both ends of
// the round trip.
//
// The bridge this drives is pure host API and fails silently when it moves:
// `connectedHover` reads `session.hovered.hoverPosition.{coord, refName}`,
// where `coord` is pxToBp's 1-based display number, and looks the base up in
// the transcript's g2p map. A host that renames the field, or switches to the
// 0-based `coord0` sibling, returns undefined here — no throw, no console line,
// the residue simply stops lighting up. Nothing else in the suite touches it.
//
// Scanned rather than computed, because only coding bases are in g2p and the
// point is not to rediscover where the CDS is on screen. One pixel at a time,
// along a y the host itself reports a feature at: 570 coding bases in a 12 kb
// window is under 5% of the width, so the earlier coarse sweep missed the CDS
// entirely about one run in seven — a flaky test wearing the costume of a
// broken bridge.
export async function hoverGenomeUntilStructureResponds(page: Page): Promise<{
  genomeCoord: number
  refName: string
  structureSeqPos: number
  hoverGenomeLocus: string
}> {
  const { y } = await findFeature(page)
  const box = await page.$eval(TRACK_CONTAINER, el => {
    const { left, right } = el.getBoundingClientRect()
    return { left, right }
  })
  // Read both ends every time, so a miss can say which half was silent rather
  // than only that the pair never met.
  const read = () =>
    page.evaluate(() => {
      const session = window.JBrowseSession
      const structure = session?.views?.find(v => v.type === 'ProteinView')
        ?.structures?.[0]
      const mapping = structure?.genomeToTranscriptSeqMapping
      const pos = session?.hovered?.hoverPosition
      return {
        hovered: pos,
        structureHover: structure?.hoverPosition,
        locus: structure?.hoverGenomeLocus,
        mappingRefName: mapping?.refName,
        // whether the base under the pointer is coding at all, refName aside:
        // separates "never found the CDS" from "found it and nothing happened"
        coding:
          mapping && pos ? mapping.g2p[pos.coord - 1] !== undefined : false,
      }
    })

  let last
  let codingSeen = 0
  for (let x = Math.ceil(box.left); x < box.right; x++) {
    await page.mouse.move(x, y)
    last = await read()
    if (last.coding) {
      codingSeen++
    }
    if (
      last.structureHover?.source === 'genome' &&
      last.hovered &&
      last.locus
    ) {
      return {
        genomeCoord: last.hovered.coord,
        refName: last.hovered.refName,
        structureSeqPos: last.structureHover.structureSeqPos,
        hoverGenomeLocus: last.locus,
      }
    }
  }
  throw new Error(
    `hovering the track never reached the structure. codingBasesHovered=${codingSeen} y=${y} last=${JSON.stringify(last)}`,
  )
}

const LAUNCH_ROW = 'Launch'

async function hoverLaunchRow(page: Page) {
  for (const item of await page.$$('[role="menuitem"]')) {
    if ((await item.evaluate(el => el.textContent)) === LAUNCH_ROW) {
      await item.hover()
      return
    }
  }
  throw new Error(`no context menu item labelled "${LAUNCH_ROW}"`)
}

/**
 * Open the context menu's Launch submenu, which the plugin's rows share with
 * every other plugin's, and return the items of both menus.
 */
export async function openLaunchSubMenu(page: Page): Promise<string[]> {
  const before = (await page.$$('[role="menuitem"]')).length
  await hoverLaunchRow(page)
  await page.waitForFunction(
    n => document.querySelectorAll('[role="menuitem"]').length > n,
    { timeout: 5000 },
    before,
  )
  return readMenuItems(page)
}

export async function clickLaunchMenuItem(
  page: Page,
  label: string,
): Promise<void> {
  await hoverLaunchRow(page)
  await page.waitForFunction(
    text =>
      [...document.querySelectorAll('[role="menuitem"]')].some(el =>
        el.textContent.includes(text),
      ),
    { timeout: 5000 },
    label,
  )
  await clickMenuItem(page, label)
}

export async function clickMenuItem(page: Page, label: string): Promise<void> {
  for (const item of await page.$$('[role="menuitem"]')) {
    const text = await item.evaluate(el => el.textContent)
    if (text.includes(label)) {
      await item.click()
      return
    }
  }
  throw new Error(`no context menu item labelled "${label}"`)
}

// Selectors for the plugin's OWN UI. Unlike the host-DOM selectors above these
// are stable by construction: the e2e always builds and installs the plugin
// from this working tree, so only the JBrowse version varies underneath. Match
// on these rather than on button labels or a library's internal class names.
// TabPanel keeps a visited tab mounted, hidden, so an unscoped selector can
// match a hidden tab's button -- enabled, invisible, and unclickable. Scope to
// the visible panel.
export const LAUNCH_BUTTON =
  '[role="tabpanel"]:not([hidden]) [data-testid="protein-launch-button"]'
export const LAUNCH_DIALOG = '[data-testid="launch-protein-view-dialog"]'
export const MOLSTAR_CANVAS = '[data-testid="protein-view-molstar"] canvas'

// The dialog resolves the transcript, isoform sequences and structure file over
// the network before it will let you launch.
export async function waitForLaunchEnabled(page: Page): Promise<void> {
  await page.waitForSelector(`${LAUNCH_BUTTON}:not([disabled])`, {
    timeout: 90_000,
  })
}

// Launch enables on the right-clicked isoform before the transcript ranking
// fills the footer's picker, and AlphaFold DB, RCSB and the complex list each
// answer in their own time, so a capture taken on the button alone shows a
// list still loading.
export async function waitForStructureListPainted(page: Page): Promise<void> {
  await page.waitForFunction(
    dialog => {
      const list = document.querySelector(
        `${dialog} [data-testid="structure-list"]`,
      )
      return (
        !!list &&
        list.querySelectorAll('[data-testid^="structure-row-"]').length > 0 &&
        !/Listing PDB entries|Asking AlphaFold DB/.test(list.textContent) &&
        !!document.querySelector(`${dialog} .MuiSelect-select`)
      )
    },
    { timeout: 90_000 },
    LAUNCH_DIALOG,
  )
}

// A row of the dialog's structure list, by its key ('alphafold', 'pdb:9btm',
// 'complex:AF-…'); clicking anywhere on it toggles its checkbox.
export async function clickStructureRow(page: Page, key: string) {
  await page.click(`${LAUNCH_DIALOG} [data-testid="structure-row-${key}"]`)
}

export async function checkedStructureRows(page: Page): Promise<string[]> {
  return page.$$eval(`${LAUNCH_DIALOG} [data-testid^="structure-row-"]`, rows =>
    rows
      .filter(row => row.querySelector('input[type="checkbox"]:checked'))
      .map(row =>
        (row.getAttribute('data-testid') ?? '').replace('structure-row-', ''),
      ),
  )
}

// Opens a folded section: the rest of the protein on its own or with a
// partner, or the short fragments
export async function expandStructureSection(page: Page, section: string) {
  await page.evaluate(
    (dialog, section) => {
      const buttons = document.querySelectorAll(
        `${dialog} [data-testid="structure-section-${section}"] button`,
      )
      ;[...buttons]
        .find(b => b.textContent.startsWith('Show '))
        ?.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    },
    LAUNCH_DIALOG,
    section,
  )
}

// The docs' video harness pads the dialog container so a dialog clears its
// caption strip, which leaves the paper shorter than the window less its
// margins
export const VIDEO_HARNESS_DIALOG_PADDING =
  '.MuiDialog-container{padding-bottom:100px;box-sizing:border-box}'

// Whether Launch is what a click on its centre would land on, read by hit test:
// puppeteer's click() scrolls the button into view first, so a Launch below
// the paper's fold still clicks
export async function launchButtonOnTop(page: Page): Promise<boolean> {
  return page.$eval(LAUNCH_BUTTON, el => {
    const { left, top, width, height } = el.getBoundingClientRect()
    const hit = document.elementFromPoint(left + width / 2, top + height / 2)
    return !!hit && el.contains(hit)
  })
}

export async function clickLaunch(page: Page): Promise<void> {
  const button = await page.$(LAUNCH_BUTTON)
  if (!button) {
    throw new Error(`no element matching ${LAUNCH_BUTTON} in the dialog`)
  }
  await button.click()
}

// What a text field says under itself, read through the input's
// aria-describedby rather than a library class name; empty when it says nothing
export async function fieldHelperText(page: Page, input: string) {
  return page.$eval(
    input,
    el =>
      document.getElementById(el.getAttribute('aria-describedby') ?? '')
        ?.textContent ?? '',
  )
}

// The host's view menu of the protein view: the one menu button among the
// protein view's own ancestors, so a genome view beside it is not asked
export async function openProteinViewMenu(page: Page) {
  const menuButton = '[data-testid="view_menu_icon"]'
  const index = await page.evaluate(selector => {
    let el = document.querySelector('[data-testid="protein-view-molstar"]')
    while (el && el.querySelectorAll(selector).length === 0) {
      el = el.parentElement
    }
    const buttons = el?.querySelectorAll(selector)
    return buttons?.length === 1
      ? [...document.querySelectorAll(selector)].indexOf(buttons[0]!)
      : -1
  }, menuButton)
  const button = (await page.$$(menuButton))[index]
  if (!button) {
    throw new Error('found no view menu button of its own above the Mol* view')
  }
  await button.click()
  await readMenuItems(page)
}

/**
 * Answer the page's POSTs to urls matching `urlPattern` with a 503 until
 * `pass()`, through a CDP `Fetch.enable` scoped to that pattern alone:
 * intercepting every request leaves the host on an empty session. A CORS
 * preflight, and everything once passing, goes through untouched. `stop()`
 * ends the interception.
 */
export async function failRequests(page: Page, urlPattern: string) {
  const client = await page.createCDPSession()
  const failed: string[] = []
  let failing = true
  client.on('Fetch.requestPaused', ({ requestId, request }) => {
    if (failing && request.method === 'POST') {
      failed.push(request.url)
      client
        .send('Fetch.fulfillRequest', {
          requestId,
          responseCode: 503,
          responseHeaders: [
            { name: 'access-control-allow-origin', value: '*' },
          ],
        })
        .catch(() => {})
    } else {
      client.send('Fetch.continueRequest', { requestId }).catch(() => {})
    }
  })
  await client.send('Fetch.enable', {
    patterns: [{ urlPattern, requestStage: 'Request' }],
  })
  return {
    failed,
    pass: () => {
      failing = false
    },
    stop: async () => {
      await client.send('Fetch.disable').catch(() => {})
      await client.detach().catch(() => {})
    },
  }
}

/**
 * Answer RCSB's data API as if it had no entry `pdbId`, passing every other
 * entry of the same answer through. Every four-character id RCSB accepts is
 * being issued (9XXX, the dialog leg's absent entry, became one), so an absent
 * entry is the answer edited, not an id chosen. A response-stage
 * `Fetch.enable` scoped to the GraphQL endpoint alone, as `failRequests` is.
 */
export async function hideRcsbEntry(page: Page, pdbId: string) {
  const client = await page.createCDPSession()
  const hidden = pdbId.toUpperCase()
  const kept = (entry: unknown) =>
    !(
      typeof entry === 'object' &&
      entry !== null &&
      Reflect.get(entry, 'rcsb_id') === hidden
    )
  client.on(
    'Fetch.requestPaused',
    ({ requestId, request, responseStatusCode, responseHeaders }) => {
      if (request.method !== 'POST' || responseStatusCode === undefined) {
        client.send('Fetch.continueRequest', { requestId }).catch(() => {})
        return
      }
      client
        .send('Fetch.getResponseBody', { requestId })
        .then(({ body, base64Encoded }) => {
          const text = base64Encoded
            ? Buffer.from(body, 'base64').toString('utf8')
            : body
          const answer: unknown = JSON.parse(text)
          const data: unknown =
            typeof answer === 'object' && answer !== null
              ? Reflect.get(answer, 'data')
              : undefined
          if (typeof data === 'object' && data !== null) {
            const entries: unknown = Reflect.get(data, 'entries')
            if (Array.isArray(entries)) {
              Reflect.set(data, 'entries', entries.filter(kept))
            }
            if (!kept(Reflect.get(data, 'entry'))) {
              Reflect.set(data, 'entry', null)
            }
          }
          return client.send('Fetch.fulfillRequest', {
            requestId,
            responseCode: responseStatusCode,
            responseHeaders: (responseHeaders ?? []).filter(
              h => h.name.toLowerCase() !== 'content-length',
            ),
            body: Buffer.from(JSON.stringify(answer)).toString('base64'),
          })
        })
        .catch(() => {
          client.send('Fetch.continueRequest', { requestId }).catch(() => {})
        })
    },
  )
  await client.send('Fetch.enable', {
    patterns: [
      { urlPattern: '*data.rcsb.org/graphql*', requestStage: 'Response' },
    ],
  })
  return {
    stop: async () => {
      await client.send('Fetch.disable').catch(() => {})
      await client.detach().catch(() => {})
    },
  }
}

export async function getProteinViewState(page: Page) {
  return page.evaluate(() => {
    const view = window.JBrowseSession?.views?.find(
      v => v.type === 'ProteinView',
    )
    const structure = view?.structures?.[0]
    const mapping = structure?.genomeToTranscriptSeqMapping
    return {
      structureCount: view?.structures?.length ?? 0,
      superposedCount: view?.superposedCount ?? 0,
      structureSeqLength: structure?.entities?.[0]?.seq.length ?? 0,
      transcriptLength: structure?.userProvidedTranscriptSequence?.length ?? 0,
      transcriptName: structure?.feature?.name ?? structure?.feature?.id ?? '',
      hasAlignment: Boolean(structure?.pairwiseAlignment),
      mappedGenomePositions: mapping ? Object.keys(mapping.g2p).length : 0,
      structures: (view?.structures ?? []).map(s => ({
        url: s.url ?? '',
        entityCount: s.entities?.length ?? 0,
        hasAlignment: Boolean(s.pairwiseAlignment),
        mappedEntityId: s.mappedEntityId,
      })),
    }
  })
}

// Whether the Mol* state cells of the labelled structure are hidden: each of
// its Mol* structures' root cell and everything built under it, read from the
// live state tree as structureVisibility.ts sets them.
export async function structureCellsHidden(
  page: Page,
  label: string,
): Promise<boolean[]> {
  return page.evaluate(label => {
    const view = window.JBrowseSession?.views?.find(
      v => v.type === 'ProteinView',
    )
    const plugin = view?.molstarPluginContext
    const structure = view?.structures?.find(s => s.label === label)
    if (!plugin || !structure) {
      return []
    }
    const { cells, tree } = plugin.state.data
    const hidden: boolean[] = []
    const walk = (ref: string) => {
      hidden.push(cells.get(ref)?.state.isHidden ?? false)
      tree.children.get(ref).forEach(walk)
    }
    for (const s of structure.molstarStructures ?? []) {
      let root = plugin.helpers.substructureParent.get(s)
      let parent = root && cells.get(root.transform.parent)
      while (root && parent?.obj?.type.name === 'Structure') {
        root = parent
        parent = cells.get(root.transform.parent)
      }
      if (root) {
        walk(root.transform.ref)
      }
    }
    return hidden
  }, label)
}

// Open a session spec on the test instance, the way a shared link does.
/**
 * The residue marks the protein view drew: the atoms each mark's component
 * holds, and the size factor of each representation that draws them. A mark
 * whose site matched nothing builds neither.
 */
export async function residueMarkCells(page: Page) {
  return page.evaluate(() => {
    const plugin = window.JBrowseSession?.views?.find(
      v => v.type === 'ProteinView',
    )?.molstarPluginContext
    const marks = [...(plugin?.state.data.cells.values() ?? [])].filter(
      cell =>
        cell.obj && cell.transform.tags?.includes('jbrowse-residue-marks'),
    )
    return {
      atoms: marks.flatMap(cell =>
        cell.obj?.type.name === 'Structure'
          ? [cell.obj.data?.elementCount ?? 0]
          : [],
      ),
      sizeFactors: marks.flatMap(cell =>
        cell.obj?.type.name === 'Structure 3D'
          ? [cell.transform.params?.type?.params?.sizeFactor]
          : [],
      ),
    }
  })
}

/** The text each residue text representation of the view's marks writes,
 * once it has drawn. */
export async function residueMarkTexts(page: Page) {
  return page.evaluate(() =>
    [
      ...(window.JBrowseSession?.views
        ?.find(v => v.type === 'ProteinView')
        ?.molstarPluginContext?.state.data.cells.values() ?? []),
    ].flatMap(cell =>
      cell.obj && cell.transform.params?.type?.name === 'protein3d-residue-text'
        ? (cell.transform.params.type.params?.texts ?? []).map(
            ([, text]) => text,
          )
        : [],
    ),
  )
}

// a config's default session, as a fresh visit opens it
export async function openConfig(page: Page, config: string) {
  await page.goto(
    `http://localhost:${JBROWSE_PORT}/?config=${encodeURIComponent(config)}`,
    { waitUntil: 'domcontentloaded' },
  )
}

export async function openSessionSpec(
  page: Page,
  spec: object,
  config?: string,
) {
  const configParam = config ? `config=${encodeURIComponent(config)}&` : ''
  const url = `http://localhost:${JBROWSE_PORT}/?${configParam}session=spec-${encodeURIComponent(JSON.stringify(spec))}`
  await page.goto(url, { waitUntil: 'domcontentloaded' })
}

/**
 * Remove every protein view, and the workspace tab each leaves empty. The host
 * keeps an emptied tab as a "Select a view to launch" cell, and the next launch
 * splits beside it, so without this a leg's layout depends on which legs ran
 * before it. Closing a cell remounts the genome view, so this waits for the
 * gene track to draw again.
 */
export async function closeProteinViews(page: Page) {
  await page.evaluate(() => {
    const session = window.JBrowseSession!
    for (const view of session.views!.filter(v => v.type === 'ProteinView')) {
      const tabId =
        view.id === undefined
          ? undefined
          : session.tabContainingView?.(view.id)?.tab.id
      session.removeView!(view)
      if (
        tabId !== undefined &&
        session.findTab?.(tabId)?.tab.viewIds.length === 0
      ) {
        session.closeTab!(tabId)
      }
    }
  })
  await page.waitForSelector(`${TRACK_CONTAINER} ${PAINTED_FEATURES}`, {
    timeout: 60_000,
  })
}

// Fraction of the molstar canvas that is not blank. Read back from a real
// screenshot rather than the WebGL buffer so it does not depend on molstar
// preserving its drawing buffer.
async function molstarInk(page: Page): Promise<number> {
  // Scrolled into view and clipped to the viewport: alignment panels above the
  // viewer push it below the fold, and pixels outside the viewport come back
  // blank. The scroll is put back afterwards: a poll that lands after the
  // header grew a row left the panel scrolled past it, and the next capture
  // recorded a view with its first structure row cut off.
  const canvas = '[class*="msp-plugin"] canvas'
  const { clip, scrollTops } = await page.$eval(canvas, el => {
    const ancestors = []
    for (let a = el.parentElement; a; a = a.parentElement) {
      ancestors.push(a)
    }
    const scrollTops = ancestors.map(a => a.scrollTop)
    el.scrollIntoView({ block: 'nearest' })
    const { x, y, width, height } = el.getBoundingClientRect()
    return {
      scrollTops,
      clip: {
        x,
        y,
        width: Math.min(width, window.innerWidth - x),
        height: Math.min(height, window.innerHeight - y),
      },
    }
  })
  const { data, width, height } = PNG.sync.read(
    Buffer.from(await page.screenshot({ clip })),
  )
  await page.$eval(
    canvas,
    (el, tops) => {
      let a = el.parentElement
      for (const top of tops) {
        if (a) {
          a.scrollTop = top
          a = a.parentElement
        }
      }
    },
    scrollTops,
  )
  let inked = 0
  for (let i = 0; i < data.length; i += 4) {
    const darkness = 765 - data[i]! - data[i + 1]! - data[i + 2]!
    if (darkness > 30) {
      inked++
    }
  }
  return inked / (width * height)
}

/**
 * The features of a 1D view's ClinVar track with a given name, read off the
 * inline config the launch wrote them into.
 */
export async function clinVarTrackFeatures(
  page: Page,
  viewId: string,
  name: string,
): Promise<Record<string, unknown>[]> {
  return page.evaluate(
    (id, wanted) => {
      const view = window.JBrowseSession?.views?.find(v => v.id === id)
      const track = view?.tracks?.find(t =>
        t.configuration?.trackId?.endsWith('-ClinVar'),
      )
      const adapter = track?.configuration?.adapter
      // the slot's value, however the host's config model exposes it
      const slot: unknown = adapter?.features
      const features: unknown =
        typeof slot === 'object' && slot !== null && 'value' in slot
          ? slot.value
          : slot
      const matched = (Array.isArray(features) ? features : []).filter(
        (f): f is Record<string, unknown> =>
          typeof f === 'object' &&
          f !== null &&
          'name' in f &&
          f.name === wanted,
      )
      if (matched.length === 0) {
        // what was there instead, for the assertion's diff
        return [
          {
            diagnostic: true,
            trackFound: !!track,
            adapterKeys: adapter ? Object.keys(adapter) : [],
            featuresType: typeof features,
            featureCount: Array.isArray(features) ? features.length : -1,
            first: Array.isArray(features) ? features[0] : undefined,
          },
        ]
      }
      return matched
    },
    viewId,
    name,
  )
}

function proteinViewReports(page: Page) {
  return page.evaluate(() =>
    (window.JBrowseSession?.views ?? [])
      .filter(v => v.type === 'ProteinView')
      .map(v => v.report),
  )
}

// The protein view just asked for has loaded, aligned, colored and superposed
// every structure (showLoading.ts), Mol* has drawn, and the rest of the app has
// settled around it. Capture waits by view type because the app reads ready
// from before a launch until the view is added, and it fails on a view's error,
// which the view draws in the host's error box. A structure that failed draws
// no box, so the view's report is read after.
export async function waitForProteinView(page: Page, timeout = 150_000) {
  await explainTimeout(
    waitForJBrowseReady(page, { viewTypes: ['ProteinView'], timeout }),
    `protein view not ready within ${timeout / 1000}s`,
    () => proteinViewReports(page),
  )
  const reports = await proteinViewReports(page)
  if (reports.some(r => r?.error ?? r?.structures.some(s => s?.error))) {
    throw new Error(`protein view failed: ${JSON.stringify(reports)}`)
  }
  const inkDeadline = Date.now() + 15_000
  let ink = await molstarInk(page)
  while (ink <= 0.005 && Date.now() < inkDeadline) {
    await new Promise(r => setTimeout(r, 1000))
    ink = await molstarInk(page)
  }
  if (ink <= 0.005) {
    throw new Error(
      `molstar canvas blank 15s after the view read ready (ink=${ink.toFixed(4)})`,
    )
  }
}
