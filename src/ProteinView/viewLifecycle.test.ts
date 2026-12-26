// @vitest-environment jsdom
/**
 * The real view model over a headless Mol* plugin, through the events that
 * replace a structure's node, its plugin or its file under it.
 */
import { createServer } from 'node:http'

import TimeTraveller from '@jbrowse/core/util/TimeTraveller'
import { types } from '@jbrowse/mobx-state-tree'
import { StateTransforms } from 'molstar/lib/mol-plugin-state/transforms'
import { StateSelection } from 'molstar/lib/mol-state'
import { afterEach, expect, test, vi } from 'vitest'

import { caOnlyMmcif } from '../test_data/molstarStructure'
import loadMolstar from './loadMolstar'
import { MEASUREMENT_TAG } from './measurements'
import stateModelFactory from './model'
import { SESSION_HIGHLIGHTS_TAG, labelAnchors } from './sessionHighlights'

import type { ProteinStructureSpec } from './proteinViewSpec'
import type * as StructureVisibility from './structureVisibility'
import type * as JBrowseCoreUtil from '@jbrowse/core/util'
import type { PluginContext } from 'molstar/lib/mol-plugin/context'

const session = vi.hoisted(() => ({
  hovered: undefined,
  views: new Array<unknown>(),
  highlights: new Array<unknown>(),
  highlightsVisible: true,
  assemblyManager: {
    get: (name: string) => ({ name, aliases: [], getCanonicalRefName: String }),
  },
  getTrackById: () => undefined,
}))

const visibility = vi.hoisted(() => ({
  held: undefined as Promise<void> | undefined,
}))

vi.mock('./structureVisibility', async importActual => {
  const actual = await importActual<typeof StructureVisibility>()
  return {
    setStructuresHidden: async (
      args: Parameters<typeof actual.setStructuresHidden>[0],
    ) => {
      await visibility.held
      return actual.setStructuresHidden(args)
    },
  }
})

vi.mock('@jbrowse/core/util', async importActual => {
  const actual = await importActual<typeof JBrowseCoreUtil>()
  const { localRpcManager } = await import('../test_data/localRpcManager')
  const rpcManager = localRpcManager()
  return {
    ...actual,
    getSession: () => ({ ...session, rpcManager }),
  }
})

const Session = types.model({ views: types.array(stateModelFactory()) })
const Root = types.model({
  session: Session,
  history: types.optional(TimeTraveller, { targetPath: '../session' }),
})

const TRANSCRIPT = 'MKAAYLSMFGKEDHKPFGDDEVELFRAVPG'
const THREE_LETTER: Record<string, string> = {
  A: 'ALA',
  D: 'ASP',
  E: 'GLU',
  F: 'PHE',
  G: 'GLY',
  H: 'HIS',
  K: 'LYS',
  L: 'LEU',
  M: 'MET',
  P: 'PRO',
  R: 'ARG',
  S: 'SER',
  V: 'VAL',
  Y: 'TYR',
}
const HELIX_CHAIN = {
  asym: 'A',
  entity: '1',
  residues: Array.from(TRANSCRIPT, aa => THREE_LETTER[aa]!),
}
const HELIX = caOnlyMmcif([HELIX_CHAIN])

// a transcript on bases 0..90 of chr1 in one exon
const MAPPED = {
  userProvidedTranscriptSequence: TRANSCRIPT,
  connectedViewId: 'genome',
  feature: {
    uniqueId: 'transcript',
    refName: 'chr1',
    start: 0,
    end: 90,
    strand: 1,
    subfeatures: [
      { type: 'CDS', refName: 'chr1', start: 0, end: 90, phase: 0 },
    ],
  },
}

function highlightCodon(label: string) {
  session.views = [{ id: 'genome', assemblyNames: ['hg38'] }]
  session.highlights = [
    { assemblyName: 'hg38', refName: 'chr1', start: 12, end: 15, label },
  ]
}

const cleanups: (() => void)[] = []
afterEach(() => {
  for (const cleanup of cleanups.splice(0)) {
    cleanup()
  }
  session.views = []
  session.highlights = []
  visibility.held = undefined
})

function openView(structures: ProteinStructureSpec[]) {
  const root = Root.create({
    session: { views: [{ type: 'ProteinView', structures }] },
  })
  const view = root.session.views[0]!
  return { root, view }
}

async function newPlugin() {
  const { PluginContext, DefaultPluginSpec, registerColorThemes } =
    await loadMolstar()
  const plugin = new PluginContext(DefaultPluginSpec())
  await plugin.init()
  registerColorThemes(plugin)
  cleanups.push(() => {
    plugin.dispose()
  })
  return plugin
}

/** Serves the helix, or what `respond` says for the nth request of a path */
async function serve(
  respond: (path: string, nth: number) => Promise<number> | number,
) {
  const asked = new Map<string, number>()
  const server = createServer((req, res) => {
    const path = req.url ?? ''
    const nth = (asked.get(path) ?? 0) + 1
    asked.set(path, nth)
    void (async () => {
      const status = await respond(path, nth)
      res.writeHead(status, { 'access-control-allow-origin': '*' })
      res.end(status === 200 ? HELIX : '')
    })()
  })
  await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve))
  cleanups.push(() => {
    server.closeAllConnections()
    server.close()
  })
  const address = server.address()
  return `http://127.0.0.1:${typeof address === 'object' ? address?.port : ''}`
}

function trajectories(plugin: PluginContext) {
  return plugin.state.data.select(
    StateSelection.Generators.ofTransformer(
      StateTransforms.Model.TrajectoryFromMmCif,
    ),
  ).length
}

const soon = { timeout: 15_000 }

test('a view restored during a stalled download does not wait on it', async () => {
  const never = new Promise<number>(() => {})
  const base = await serve((path, nth) =>
    path === '/b.cif' && nth === 1 ? never : 200,
  )
  const mapped = { userProvidedTranscriptSequence: TRANSCRIPT }
  const { view } = openView([
    { url: `${base}/a.cif`, ...mapped },
    { url: `${base}/b.cif`, ...mapped },
  ])
  view.setMolstarPluginContext(await newPlugin())
  await vi.waitFor(() => {
    expect(view.structures[0]?.loadedToMolstar).toBe(true)
  }, soon)
  view.setMolstarPluginContext(undefined)
  view.setMolstarPluginContext(await newPlugin())
  await vi.waitFor(() => {
    expect(view.showLoading).toBe(false)
  }, soon)
  expect(view.superposedCount).toBe(2)
})

// Undo applies a snapshot, which rebuilds the structure nodes of a view it
// changes without any removal of theirs
test('undoing a change to the view leaves one copy of each structure', async () => {
  const { root, view } = openView([{ data: HELIX }])
  const plugin = await newPlugin()
  view.setMolstarPluginContext(plugin)
  await vi.waitFor(() => {
    expect(view.showLoading).toBe(false)
  }, soon)
  root.history.initialize()
  const { height } = view
  view.setHeight(height + 50)
  root.history.undo()
  expect(view.height).toBe(height)
  await vi.waitFor(() => {
    expect(view.structures[0]?.loadedToMolstar).toBe(true)
    expect(trajectories(plugin)).toBe(1)
  }, soon)
})

test('undoing an added structure takes it out of Mol*', async () => {
  const { root, view } = openView([{ data: HELIX }])
  const plugin = await newPlugin()
  view.setMolstarPluginContext(plugin)
  await vi.waitFor(() => {
    expect(view.showLoading).toBe(false)
  }, soon)
  root.history.initialize()
  view.addStructure({ data: HELIX })
  await vi.waitFor(() => {
    expect(trajectories(plugin)).toBe(2)
    expect(view.showLoading).toBe(false)
  }, soon)
  root.history.undo()
  expect(view.structures).toHaveLength(1)
  await vi.waitFor(() => {
    expect(view.structures[0]?.loadedToMolstar).toBe(true)
    expect(trajectories(plugin)).toBe(1)
  }, soon)
})

test('a retried load still lights the residues the spec names', async () => {
  const base = await serve((_path, nth) => (nth === 1 ? 503 : 200))
  const { view } = openView([
    {
      url: `${base}/a.cif`,
      userProvidedTranscriptSequence: TRANSCRIPT,
      initialTranscriptResidues: { start: 3, end: 5 },
    },
  ])
  const failure = vi.spyOn(console, 'error').mockImplementation(() => {})
  view.setMolstarPluginContext(await newPlugin())
  const structure = view.structures[0]!
  await vi.waitFor(() => {
    expect(structure.statusMessage).toContain('503')
  }, soon)
  failure.mockRestore()
  structure.retryLoad()
  await vi.waitFor(() => {
    expect(structure.clickedStructureRanges).toEqual([{ start: 2, end: 5 }])
  }, soon)
  expect(structure.seedLit).toBe(true)
})

test('an assembly picked while the file loads is the one that opens', async () => {
  let release = () => {}
  const held = new Promise<number>(resolve => {
    release = () => {
      resolve(200)
    }
  })
  const base = await serve((_path, nth) => (nth === 1 ? held : 200))
  const { view } = openView([{ url: `${base}/a.cif` }])
  view.setMolstarPluginContext(await newPlugin())
  const structure = view.structures[0]!
  structure.setAssembly('2')
  release()
  await vi.waitFor(() => {
    expect(structure.loadedAssembly).toBe(structure.assembly)
    expect(structure.loadedToMolstar).toBe(true)
  }, soon)
})

// a capture shoots the moment the ready marker says so
test('the ready marker waits for a distance', async () => {
  const { view } = openView([{ data: HELIX }])
  const plugin = await newPlugin()
  view.setMolstarPluginContext(plugin)
  await vi.waitFor(() => {
    expect(view.showLoading).toBe(false)
  }, soon)
  const lines = () =>
    plugin.state.data.select(
      StateSelection.Generators.root.subtree().withTag(MEASUREMENT_TAG),
    ).length
  view.applyFigure({ distances: [{ a: 'A:3', b: 'A:20' }] })
  expect(view.showLoading).toBe(true)
  await vi.waitFor(() => {
    expect(view.showLoading).toBe(false)
  }, soon)
  expect(lines()).toBeGreaterThan(0)
})

// the distances and marks sync on a hidden structure too, so its own change
// is held back until theirs are done
test('the ready marker waits for a visibility change', async () => {
  const { view } = openView([{ data: HELIX }])
  view.setMolstarPluginContext(await newPlugin())
  await vi.waitFor(() => {
    expect(view.showLoading).toBe(false)
  }, soon)
  let release = () => {}
  visibility.held = new Promise<void>(resolve => {
    release = resolve
  })
  view.structures[0]!.setShow(false)
  await new Promise(resolve => setTimeout(resolve, 200))
  expect(view.showLoading).toBe(true)
  release()
  await vi.waitFor(() => {
    expect(view.showLoading).toBe(false)
  }, soon)
})

test('removing the one structure that loaded takes its distance notice, mark notice and key with it', async () => {
  const base = await serve(() => 503)
  const failure = vi.spyOn(console, 'error').mockImplementation(() => {})
  const { view } = openView([{ data: HELIX }, { url: `${base}/b.cif` }])
  view.setColor({ field: 'chain' })
  view.applyFigure({
    distances: [{ a: 'A:3', b: 'A:999' }],
    marks: [{ site: 'A:999' }],
  })
  view.setMolstarPluginContext(await newPlugin())
  await vi.waitFor(() => {
    expect(view.showLoading).toBe(false)
    expect(view.shownNotices).toHaveLength(2)
  }, soon)
  failure.mockRestore()
  expect(view.colorKey).toBeDefined()
  view.removeStructure(view.structures[0]!)
  await vi.waitFor(() => {
    expect(view.showLoading).toBe(false)
  }, soon)
  expect(view.shownNotices).toEqual([])
  expect(view.colorKey).toBeUndefined()
})

// both hang off Mol*'s own measurement group rather than the structure, so
// hiding the structure leaves them
test('hiding a structure hides its distances and its text marks, and showing it draws them again', async () => {
  const { view } = openView([{ data: HELIX }])
  const plugin = await newPlugin()
  const addLabel = vi
    .spyOn(plugin.managers.structure.measurement, 'addLabel')
    .mockResolvedValue(undefined)
  view.applyFigure({
    distances: [{ a: 'A:3', b: 'A:20' }],
    marks: [
      { site: 'A:3', mark: 'text', encoding: { text: { value: 'K3' } } },
      { site: 'A:999' },
    ],
  })
  view.setMolstarPluginContext(plugin)
  const settled = () =>
    vi.waitFor(() => {
      expect(view.showLoading).toBe(false)
    }, soon)
  const lines = () =>
    plugin.state.data.select(
      StateSelection.Generators.root.subtree().withTag(MEASUREMENT_TAG),
    ).length
  await settled()
  const drawn = lines()
  expect(drawn).toBeGreaterThan(0)
  expect(addLabel).toHaveBeenCalled()
  addLabel.mockClear()
  view.structures[0]!.setShow(false)
  await settled()
  expect(lines()).toBe(0)
  view.applyFigure({ marks: view.marks })
  await settled()
  expect(addLabel).not.toHaveBeenCalled()
  expect(view.shownNotices).toHaveLength(1)
  view.structures[0]!.setShow(true)
  await settled()
  expect(lines()).toBe(drawn)
  expect(addLabel).toHaveBeenCalledTimes(1)
})

test("a labelled highlight on an ensemble marks the residue in every model and writes one label, the first model's", async () => {
  highlightCodon('Y5C')
  const { view } = openView([
    { data: caOnlyMmcif([HELIX_CHAIN], { models: 3 }), ...MAPPED },
  ])
  const plugin = await newPlugin()
  view.setMolstarPluginContext(plugin)
  await vi.waitFor(() => {
    expect(view.showLoading).toBe(false)
  }, soon)
  const spheres = plugin.state.data.select(
    StateSelection.Generators.root
      .subtree()
      .withTag(SESSION_HIGHLIGHTS_TAG)
      .withTransformer(
        StateTransforms.Representation.StructureRepresentation3D,
      ),
  )
  expect(spheres).toHaveLength(3)
  expect([...labelAnchors(plugin).values()].map(a => a.label)).toEqual(['Tyr5'])
})

test('a saved camera stays put beside a seeded residue, which is focused where it is', async () => {
  const { view } = openView([
    { data: HELIX, ...MAPPED, initialResidues: { start: 5, end: 5 } },
  ])
  view.applyFigure({
    camera: { position: [0, 0, 50], target: [0, 0, 0], up: [0, 1, 0] },
  })
  const plugin = await newPlugin()
  const moved = vi
    .spyOn(plugin.managers.camera, 'focusLoci')
    .mockImplementation(() => {})
  const focused = vi.spyOn(plugin.managers.structure.focus, 'setFromLoci')
  view.setMolstarPluginContext(plugin)
  await vi.waitFor(() => {
    expect(view.showLoading).toBe(false)
    expect(focused).toHaveBeenCalled()
  }, soon)
  expect(moved).not.toHaveBeenCalled()
})
