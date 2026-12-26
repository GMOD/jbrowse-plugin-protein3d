import { SimpleFeature } from '@jbrowse/core/util'
import { afterEach, expect, test, vi } from 'vitest'

import { getConditionalProteinLaunches } from '../utils/launchViewUtils'
import { launchProteinAnnotationView } from './launchProteinAnnotationView'
import { proteinTrackConfs } from './proteinTrackSetup'

import type { LaunchingGenomeView } from '../utils/genomeView'
import type { AbstractSessionModel } from '@jbrowse/core/util'

afterEach(() => {
  vi.unstubAllGlobals()
})

const feature = new SimpleFeature({
  uniqueId: 'gene',
  refName: 'chr17',
  start: 0,
  end: 10,
})

const gffOf = (accession: string) =>
  [
    '##gff-version 3',
    `${accession}\tUniProtKB\tChain\t1\t393\t.\t.\t.\tID=PRO_0000185703`,
    `${accession}\tUniProtKB\tDNA binding\t102\t292\t.\t.\t.\t`,
    '',
  ].join('\n')

const FILES = 'https://alphafold.ebi.ac.uk/files'

function prediction(accession: string, amAnnotationsUrl?: string) {
  return {
    uniprotAccession: accession,
    modelEntityId: `AF-${accession}-F1`,
    cifUrl: `${FILES}/AF-${accession}-F1-model_v6.cif`,
    plddtDocUrl: `${FILES}/AF-${accession}-F1-confidence_v6.json`,
    amAnnotationsUrl,
    sequence: 'MEEP',
  }
}

const HUMAN = [
  prediction('P04637', `${FILES}/AF-P04637-F1-aa-substitutions.csv`),
  prediction('P04637-2'),
]

/** P04637 took Q15086 in, and UniProt answers for it */
function currentAccession(url: string) {
  const [, accession = ''] = /uniprotkb\/(\w+)\.gff/.exec(url) ?? []
  return accession === 'Q15086' ? 'P04637' : accession
}

function stubFetch(models: () => Response = () => Response.json(HUMAN)) {
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string) =>
      url.includes('/api/prediction/')
        ? models()
        : new Response(gffOf(currentAccession(url))),
    ),
  )
}

interface StubView {
  id: string
  events: string[]
  launchTrack: (
    trackId: string,
    options: { inlineConf: Record<string, unknown> },
  ) => Promise<unknown>
  navToLocString: (loc: string, assemblyName: string) => Promise<void>
}

function stubSession(
  launchTrack: (trackId: string) => Promise<unknown> = async () => ({}),
) {
  const assemblies = new Set<string>()
  const views: StubView[] = []
  const launched: { viewId: string; trackId: string; conf: unknown }[] = []
  return {
    views,
    launched,
    addTemporaryAssembly: vi.fn((conf: Record<string, unknown>) => {
      assemblies.add(String(conf.name))
    }),
    addView: vi.fn(() => {
      const id = `view${views.length + 1}`
      const events: string[] = []
      const view: StubView = {
        id,
        events,
        // the host throws on any other form: the positional
        // (trackId, snapshot, settings, inlineConf) of the 5.0.0 betas included
        launchTrack: async (trackId, ...rest: unknown[]) => {
          const [options] = rest
          if (
            rest.length !== 1 ||
            typeof options !== 'object' ||
            options === null ||
            Object.keys(options).join() !== 'inlineConf'
          ) {
            throw new Error('launchTrack takes (trackId, { inlineConf })')
          }
          const conf = (options as { inlineConf: unknown }).inlineConf
          events.push(trackId)
          launched.push({ viewId: id, trackId, conf })
          return launchTrack(trackId)
        },
        navToLocString: async (loc, assemblyName) => {
          events.push(`nav ${loc} ${assemblyName}`)
        },
      }
      views.push(view)
      return view
    }),
    notifyError: vi.fn(),
    assemblyManager: {
      has: (name: string) => assemblies.has(name),
    },
  }
}

test('a failed UniProt download adds no assembly, track or view', async () => {
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => new Response('gone', { status: 503 })),
  )
  const s = stubSession()
  await expect(
    launchProteinAnnotationView({ session: s, feature, uniprotId: 'P04637' }),
  ).rejects.toThrow(/503/)
  expect(s.addTemporaryAssembly).not.toHaveBeenCalled()
  expect(s.addView).not.toHaveBeenCalled()
  expect(s.launched).toEqual([])
})

// the session track list rejects a config naming a temporary assembly, and the
// stub has no `addSessionTrackConf` to call
test('every track config goes to the view, under ids the view prefixes', async () => {
  stubFetch()
  const s = stubSession()
  await launchProteinAnnotationView({
    session: s,
    feature,
    uniprotId: 'P04637',
  })
  const confs = proteinTrackConfs({
    uniprotId: 'P04637',
    featureTypes: ['Chain', 'DNA binding'],
    confidenceUrl: `${FILES}/AF-P04637-F1-confidence_v6.json`,
    alphaMissenseUrl: `${FILES}/AF-P04637-F1-aa-substitutions.csv`,
    idPrefix: 'view1-P04637',
  })
  expect(confs).toHaveLength(3)
  expect(s.launched).toEqual(
    confs.map(conf => ({ viewId: 'view1', trackId: conf.trackId, conf })),
  )
  expect(s.views[0]?.events.at(-1)).toBe('nav P04637 P04637')
  expect(s.notifyError).not.toHaveBeenCalled()
  expect('addSessionTrackConf' in s).toBe(false)
})

// adding the assembly a second time made the host warn "already exists", and
// another isoform of an entry is the usual reason for a second view
test('a second view of an entry reuses its assembly and opens its own tracks', async () => {
  stubFetch()
  const s = stubSession()
  await launchProteinAnnotationView({
    session: s,
    feature,
    uniprotId: 'P04637',
  })
  await launchProteinAnnotationView({
    session: s,
    feature,
    uniprotId: 'P04637',
  })
  expect(s.addTemporaryAssembly).toHaveBeenCalledOnce()
  expect(s.addView).toHaveBeenCalledTimes(2)
  const idsOf = (viewId: string) =>
    s.launched.filter(l => l.viewId === viewId).map(l => l.trackId)
  expect(idsOf('view1')).toHaveLength(3)
  expect(idsOf('view2')).toEqual(
    idsOf('view1').map(id => id.replace('view1-', 'view2-')),
  )
  expect(new Set(s.launched.map(l => l.trackId)).size).toBe(6)
})

function trackNames(s: ReturnType<typeof stubSession>, viewId = 'view1') {
  return s.launched
    .filter(l => l.viewId === viewId)
    .map(l => l.trackId.slice(l.trackId.indexOf('-', viewId.length + 1) + 1))
}

// AlphaFold DB publishes AlphaMissense for human entries alone, and the track
// was opened on a url that answered 404
test('an entry AlphaFold DB lists no AlphaMissense for gets no such track', async () => {
  stubFetch(() => Response.json([prediction('P02340')]))
  const s = stubSession()
  await launchProteinAnnotationView({
    session: s,
    feature,
    uniprotId: 'P02340',
  })
  expect(trackNames(s)).toEqual(['UniProt-features', 'AlphaFold-confidence'])
  expect(s.notifyError).not.toHaveBeenCalled()
})

// dystrophin has isoform models and none of its entry
test('an isoform model lends the entry neither of its files', async () => {
  stubFetch(() => Response.json([prediction('P11532-4')]))
  const s = stubSession()
  await launchProteinAnnotationView({
    session: s,
    feature,
    uniprotId: 'P11532',
  })
  expect(trackNames(s)).toEqual(['UniProt-features'])
})

// AlphaFold DB lists the products of P0DTD1, ORF1ab, each under its accession
// and numbered from 1, the first of them residues 1368-1493
test("a product's model lends the polyprotein's entry neither of its files", async () => {
  stubFetch(() =>
    Response.json([
      { ...prediction('P0DTD1'), modelEntityId: 'AF-0000000365840311' },
    ]),
  )
  const s = stubSession()
  await launchProteinAnnotationView({
    session: s,
    feature,
    uniprotId: 'P0DTD1',
  })
  expect(trackNames(s)).toEqual(['UniProt-features'])
})

// UniProt redirects to the entry, whose files name P04637 alone, so the view
// went looking for a sequence called Q15086 and the launch failed
test('an accession merged into another opens the entry it is now', async () => {
  stubFetch()
  const s = stubSession()
  await launchProteinAnnotationView({
    session: s,
    feature,
    uniprotId: 'Q15086',
  })
  expect(s.addTemporaryAssembly).toHaveBeenCalledWith(
    expect.objectContaining({ name: 'P04637' }),
  )
  expect(s.views[0]?.events.at(-1)).toBe('nav P04637 P04637')
  expect(trackNames(s)).toHaveLength(3)
})

test('AlphaFold DB failing costs its tracks, by name, and not the view', async () => {
  stubFetch(() => new Response('busy', { status: 503 }))
  const s = stubSession()
  const launch = () =>
    launchProteinAnnotationView({ session: s, feature, uniprotId: 'P04637' })
  await launch()
  expect(trackNames(s)).toEqual(['UniProt-features'])
  expect(s.notifyError).toHaveBeenCalledOnce()
  expect(s.notifyError.mock.calls[0]?.[0]).toMatch(
    /AlphaFold confidence and AlphaMissense tracks.*503/,
  )
  // a later view asks again
  stubFetch()
  await launch()
  expect(trackNames(s, 'view2')).toHaveLength(3)
})

test('a track that fails to open is reported by name and the rest still open', async () => {
  stubFetch()
  const s = stubSession(async trackId => {
    if (trackId.endsWith('-UniProt-features')) {
      throw new Error('no such adapter')
    }
    return {}
  })
  await launchProteinAnnotationView({
    session: s,
    feature,
    uniprotId: 'P04637',
  })
  expect(s.notifyError).toHaveBeenCalledOnce()
  expect(s.notifyError.mock.calls[0]?.[0]).toBe(
    'Could not open the UniProt features track: Error: no such adapter',
  )
  expect(s.views[0]?.events).toEqual([
    'view1-P04637-UniProt-features',
    'view1-P04637-AlphaFold-confidence',
    'view1-P04637-AlphaMissense-scores',
    'nav P04637 P04637',
  ])
})

const linkedArgs = {
  feature,
  selectedTranscript: feature,
  uniprotId: 'P04637',
  connectedViewId: 'genome1',
  connectedAssemblyName: 'hg38',
}

// the ClinVar track waits on an alignment and a range read of the VCF, so
// the tracks that need only the entry do not wait with it
test('the ClinVar track opens last, built for the view the linkage names', async () => {
  stubFetch()
  const s = stubSession()
  const clinVar = vi.fn(
    async (linkage: { uniprotId: string }, idPrefix: string) => ({
      type: 'FeatureTrack',
      trackId: `${idPrefix}-ClinVar`,
      name: 'ClinVar',
      assemblyNames: [linkage.uniprotId],
    }),
  )
  await launchProteinAnnotationView({ session: s, ...linkedArgs, clinVar })
  expect(clinVar).toHaveBeenCalledWith(
    expect.objectContaining({
      connectedViewId: 'genome1',
      assemblyName: 'hg38',
      uniprotId: 'P04637',
    }),
    'view1-P04637',
  )
  expect(s.views[0]?.events.slice(-2)).toEqual([
    'nav P04637 P04637',
    'view1-P04637-ClinVar',
  ])
  expect(s.notifyError).not.toHaveBeenCalled()
})

test('no ClinVar track where the source has none, and its failure is its own', async () => {
  stubFetch()
  const none = stubSession()
  await launchProteinAnnotationView({
    session: none,
    ...linkedArgs,
    clinVar: async () => undefined,
  })
  expect(none.views[0]?.events.at(-1)).toBe('nav P04637 P04637')
  expect(none.notifyError).not.toHaveBeenCalled()

  const failed = stubSession()
  await launchProteinAnnotationView({
    session: failed,
    ...linkedArgs,
    clinVar: async () => {
      throw new Error('VCF unreachable')
    },
  })
  expect(failed.views[0]?.events.at(-1)).toBe('nav P04637 P04637')
  expect(failed.notifyError.mock.calls[0]?.[0]).toBe(
    'Could not open the ClinVar track: Error: VCF unreachable',
  )
})

test('an unlinked view asks for no ClinVar track', async () => {
  stubFetch()
  const s = stubSession()
  const clinVar = vi.fn(async () => undefined)
  await launchProteinAnnotationView({
    session: s,
    feature,
    uniprotId: 'P04637',
    clinVar,
  })
  expect(clinVar).not.toHaveBeenCalled()
})

// the host snackbars a config it rejects and resolves undefined, so a second
// message from here would say the same thing twice
test('a track the host declines adds no second error', async () => {
  stubFetch()
  const s = stubSession(async () => undefined)
  await launchProteinAnnotationView({
    session: s,
    feature,
    uniprotId: 'P04637',
  })
  expect(s.notifyError).not.toHaveBeenCalled()
  expect(s.views[0]?.events.at(-1)).toBe('nav P04637 P04637')
})

test('a view that cannot open tracks fails the launch', async () => {
  stubFetch()
  const s = { ...stubSession(), addView: vi.fn(() => ({ id: 'view1' })) }
  await expect(
    launchProteinAnnotationView({ session: s, feature, uniprotId: 'P04637' }),
  ).rejects.toThrow(/cannot open tracks/)
})

// The launch dialog's "Open beside the genome view" box reaches the 1D launch
// through getConditionalProteinLaunches. Callers that pass nothing (the
// extension point) keep the view below, whatever the stored preference, which
// defaults to beside. The Foldseek menu passes the stored preference, read at
// click, as its 3D launch follows it.
function splitSession() {
  const moves: unknown[] = []
  return {
    moves,
    s: {
      ...stubSession(),
      setPendingMove: (move: unknown) => moves.push(move),
      setUseWorkspaces: () => {},
    },
  }
}

const genomeView = {
  id: 'genome',
  assemblyNames: ['hg38'],
} as unknown as LaunchingGenomeView

function dialogLaunch(
  session: ReturnType<typeof splitSession>['s'],
  sideBySide?: boolean | (() => boolean),
) {
  const { launch1D } = getConditionalProteinLaunches({
    session: session as unknown as AbstractSessionModel,
    view: genomeView,
    feature,
    uniprotId: 'P04637',
    sideBySide,
  })
  return launch1D!()
}

test('the dialog 1D launch with the box ticked splits the view off to the right', async () => {
  stubFetch()
  const { s, moves } = splitSession()
  await dialogLaunch(s, true)
  expect(moves).toEqual([{ type: 'splitRight', viewId: 'view1' }])
})

test('the dialog 1D launch with the box unticked stacks the view', async () => {
  stubFetch()
  const { s, moves } = splitSession()
  await dialogLaunch(s, false)
  expect(s.addView).toHaveBeenCalledTimes(1)
  expect(moves).toEqual([])
})

test('a 1D launch passing no sideBySide stacks the view, preference or not', async () => {
  stubFetch()
  vi.stubGlobal('localStorage', {
    getItem: () => 'true',
    setItem: () => {},
  })
  const { s, moves } = splitSession()
  await dialogLaunch(s)
  expect(s.addView).toHaveBeenCalledTimes(1)
  expect(moves).toEqual([])
})

test('a 1D launch passing the stored preference reads it at click', async () => {
  stubFetch()
  let stored = false
  const { s, moves } = splitSession()
  const { launch1D } = getConditionalProteinLaunches({
    session: s as unknown as AbstractSessionModel,
    view: genomeView,
    feature,
    uniprotId: 'P04637',
    sideBySide: () => stored,
  })
  // the preference changes after the menu rendered
  stored = true
  await launch1D!()
  expect(moves).toEqual([{ type: 'splitRight', viewId: 'view1' }])
})

// A tiny layout: every view sits in a cell, a new view lands in the genome
// view's cell (the active one, as the dialog opens from its menu), and
// splitting makes a cell of its own.
function cellSession() {
  const cells: Record<string, string> = { genome: 'A' }
  let splits = 0
  const base = stubSession()
  const views: object[] = []
  const addView = vi.fn((type: string, snap: { proteinLinkage?: unknown }) => {
    const v = Object.assign(base.addView.getMockImplementation()!(), {
      proteinLinkage: snap.proteinLinkage,
    })
    cells[v.id] = 'A'
    views.push(v)
    return v
  })
  return {
    cells,
    views,
    s: {
      ...base,
      addView,
      views,
      moveViewToSplit: (id: string) => {
        cells[id] = `split${++splits}`
      },
      moveViewToTab: (id: string, tabId: string) => {
        cells[id] = cells[tabId.slice('tab-'.length)]!
      },
      tabContainingView: (id: string) => ({ tab: { id: `tab-${id}` } }),
      panelContainingView: (id: string) => ({ id: cells[id]! }),
      setPendingMove: () => {},
      setUseWorkspaces: () => {},
    },
  }
}

test('two 1D launches beside the genome view share the one other cell', async () => {
  stubFetch()
  const { s, cells } = cellSession()
  const transcript = new SimpleFeature({
    uniqueId: 'tx',
    refName: 'chr17',
    start: 0,
    end: 10,
  })
  for (const uniprotId of ['P04637', 'P04637-2']) {
    const { launch1D } = getConditionalProteinLaunches({
      session: s as unknown as AbstractSessionModel,
      view: genomeView,
      feature,
      selectedTranscript: transcript,
      uniprotId,
      sideBySide: true,
    })
    await launch1D!()
  }
  expect(s.addView).toHaveBeenCalledTimes(2)
  expect(cells.view1).not.toBe(cells.genome)
  expect(cells.view2).toBe(cells.view1)
})
