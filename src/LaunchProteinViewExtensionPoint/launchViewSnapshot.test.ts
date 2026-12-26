import { expect, test, vi } from 'vitest'

import { ALIGNMENT_SITES_MARK } from '../ProteinView/color/expandedColor'
import { SOURCE_COLORS } from '../ProteinView/color/sources'
import {
  launchViewSettings,
  withGeneModel,
  withTranscripts,
} from './launchProteinView'
import { normalizeLaunch } from './normalizeLaunch'

import type { FilterMarkInput } from '../ProteinView/residueMarks'

test('every view setting a launch names reaches the view', () => {
  const snapshot = launchViewSettings({
    displayName: 'p53',
    height: 400,
    showControls: true,
    showAlignment: false,
    showHighlight: true,
    showProteinTracks: false,
    compactTracks: false,
    showAllFeatureTracks: true,
    zoomToBaseLevel: false,
    autoScrollAlignment: true,
  })
  expect(snapshot).toMatchObject({
    displayName: 'p53',
    height: 400,
    showControls: true,
    showAlignment: false,
    showHighlight: true,
    showProteinTracks: false,
    compactTracks: false,
    showAllFeatureTracks: true,
    zoomToBaseLevel: false,
    autoScrollAlignment: true,
  })
})

test('a field naming a source adds its lookup, and no color leaves the setting unset', () => {
  expect(
    launchViewSettings({
      encoding: { color: { field: 'clinvarPathogenicCount' } },
    }).transform,
  ).toEqual([SOURCE_COLORS.clinvarPathogenicCount.step])
  const bare = launchViewSettings({})
  expect(bare.encoding).toBeUndefined()
  expect(bare.alignmentAlgorithm).toBeUndefined()
})

test("a launch's alignmentDomain color draws the alignment's sites after the marks it writes", () => {
  const written = { site: 'A:1', mark: 'sphere' } as const
  expect(
    launchViewSettings({
      encoding: { color: { field: 'alignmentDomain' } },
      marks: [written],
    }),
  ).toMatchObject({
    transform: [
      SOURCE_COLORS.alignmentDomain.step,
      SOURCE_COLORS.alignmentSite.step,
    ],
    marks: [written, ALIGNMENT_SITES_MARK],
  })
})

test('a launch writing the sites mark in another key order beside an alignmentDomain color holds it once', () => {
  const written: FilterMarkInput = {
    encoding: { color: { field: 'alignmentSite' } },
    filter: [{ valid: true, field: 'alignmentSite' }],
    mark: { atoms: 'sidechain', type: 'stick' },
  }
  expect(
    launchViewSettings({
      encoding: { color: { field: 'alignmentDomain' } },
      marks: [written],
    }).marks,
  ).toEqual([written])
})

test('the channel spelling reaches the view as written', () => {
  const encoding = {
    color: { field: 'chain', scale: { unknown: '#cccccc' } },
  }
  expect(launchViewSettings({ encoding })).toEqual({
    alignmentAlgorithm: undefined,
    encoding,
    transform: [],
  })
})

test('a malformed color is refused', () => {
  expect(() =>
    launchViewSettings({ encoding: { color: { field: 'chain', scale: 3 } } }),
  ).toThrow('encoding.color.scale is an object')
})

const isoformModel = {
  url: 'https://alphafold.ebi.ac.uk/files/AF-P04637-4-F1-model_v6.cif',
}

function opened(launch: object) {
  const normalized = normalizeLaunch(launch)
  return 'error' in normalized ? [] : withGeneModel(normalized, isoformModel)
}

test('a gene launch with no structure of its own opens the model its lookup picked', () => {
  expect(
    opened({ gene: 'TP53', transcriptId: 'NM_001126118.2' }),
  ).toMatchObject([isoformModel])
})

// Each entry names its own source, so the uniprotId entry is left to the
// loader, which opens that accession's model: the canonical AF-P04637-F1
test('a gene launch with structures opens what each entry names, not the gene model', () => {
  expect(
    opened({
      gene: 'TP53',
      transcriptId: 'NM_001126118.2',
      structures: [{ uniprotId: 'P04637' }, { pdbId: '1TUP' }],
    }),
  ).toEqual([
    expect.objectContaining({ uniprotId: 'P04637', url: undefined }),
    expect.objectContaining({
      pdbId: '1TUP',
      url: 'https://files.rcsb.org/download/1TUP.cif',
    }),
  ])
})

const transcript = (uniqueId: string) => ({
  uniqueId,
  refName: 'chr17',
  start: 0,
  end: 9,
})
const translate = (f: { uniqueId: string }) =>
  Promise.resolve(`protein of ${f.uniqueId}`)

test('a transcript written without its protein is translated, once however many structures share it', async () => {
  const counted = vi.fn(translate)
  const feature = transcript('t1')
  expect(
    await withTranscripts([{ pdbId: '1TUP' }, { pdbId: '1YCR' }], {
      feature,
      translate: counted,
    }),
  ).toEqual([
    {
      pdbId: '1TUP',
      feature,
      userProvidedTranscriptSequence: 'protein of t1',
    },
    {
      pdbId: '1YCR',
      feature,
      userProvidedTranscriptSequence: 'protein of t1',
    },
  ])
  expect(counted).toHaveBeenCalledOnce()
})

// it was aligned as the launch's transcript and mapped through its own
test("a structure's own transcript is aligned as its own protein, not the launch's", async () => {
  const [own, shared] = await withTranscripts(
    [{ pdbId: '1YCR', feature: transcript('mdm2') }, { pdbId: '1TUP' }],
    { feature: transcript('tp53'), sequence: 'MEEP', translate },
  )
  expect(own?.userProvidedTranscriptSequence).toBe('protein of mdm2')
  expect(shared?.userProvidedTranscriptSequence).toBe('MEEP')
})

test("no transcript is translated for a protein written as '', an alignment given, or no feature", async () => {
  const refuse = () => Promise.reject(new Error('translated'))
  const feature = transcript('t1')
  const pairwiseAlignment = {
    consensus: '|',
    alns: [
      { id: 'a', seq: 'M' },
      { id: 'b', seq: 'M' },
    ],
  } as const
  const sequences = async (
    ...args: [
      Parameters<typeof withTranscripts>[0],
      { feature?: typeof feature },
    ]
  ) =>
    (await withTranscripts(args[0], { ...args[1], translate: refuse })).map(
      s => s.userProvidedTranscriptSequence,
    )
  expect(
    await sequences(
      [
        { pdbId: '1TUP', userProvidedTranscriptSequence: '' },
        { pdbId: '1TUP', pairwiseAlignment },
      ],
      { feature },
    ),
  ).toEqual(['', undefined])
  expect(await sequences([{ pdbId: '1TUP' }], {})).toEqual([undefined])
})
