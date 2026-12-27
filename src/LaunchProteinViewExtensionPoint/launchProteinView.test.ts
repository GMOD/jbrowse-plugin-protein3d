import { beforeEach, expect, test, vi } from 'vitest'

import { launchProteinView } from './launchProteinView'

import type * as TranslateTranscripts from '../LaunchProteinView/utils/translateTranscripts'
import type { LaunchArgs } from './launchProteinView'
import type { AbstractSessionModel, Feature } from '@jbrowse/core/util'

const opened = vi.hoisted(() => vi.fn())
vi.mock('../ProteinView/addProteinView', () => ({
  addProteinView: async (_session: unknown, snapshot: unknown) => {
    opened(snapshot)
    return { id: 'protein' }
  },
}))

// a protein that says what was translated and where
vi.mock('../LaunchProteinView/utils/translateTranscripts', async actual => ({
  ...(await actual<typeof TranslateTranscripts>()),
  fetchProteinSeq: async (args: { assemblyName: string; feature: Feature }) =>
    args.feature.get('subfeatures')?.length
      ? `${args.feature.id()} on ${args.assemblyName}`
      : undefined,
}))

const notify = vi.fn()

function sessionOf(...assemblyNames: string[]) {
  return {
    assemblyNames,
    views: [
      { id: 'human', assemblyNames: ['hg38'] },
      { id: 'mouse', assemblyNames: ['mm10'] },
    ],
    jbrowse: {},
    notify,
  } as unknown as AbstractSessionModel
}

function transcript(uniqueId: string, coding = true) {
  const row = { refName: 'chr1', start: 0, end: 9 }
  return {
    ...row,
    uniqueId,
    subfeatures: coding
      ? [{ ...row, uniqueId: `${uniqueId}-cds`, type: 'CDS' }]
      : [],
  }
}

/** The protein each structure of a launch opens aligned to, '' for none */
async function proteinsOf(
  launch: Omit<LaunchArgs, 'session'>,
  session = sessionOf('hg38', 'mm10'),
) {
  await launchProteinView({ ...launch, session })
  const [snapshot] = opened.mock.calls[0] as [
    { structures: { userProvidedTranscriptSequence?: string }[] },
  ]
  return snapshot.structures.map(s => s.userProvidedTranscriptSequence)
}

const url = 'https://example.org/a.cif'

beforeEach(() => {
  opened.mockClear()
  notify.mockClear()
  vi.spyOn(console, 'warn').mockImplementation(() => {})
})

test("a structure's transcript is translated on its own genome view's assembly, then the launch's", async () => {
  expect(
    await proteinsOf({
      connectedViewId: 'human',
      feature: transcript('tp53'),
      structures: [
        { url },
        { url, feature: transcript('trp53'), connectedViewId: 'mouse' },
        { url, feature: transcript('mdm2') },
      ],
    }),
  ).toEqual(['tp53 on hg38', 'trp53 on mm10', 'mdm2 on hg38'])
  expect(notify).not.toHaveBeenCalled()
})

test('a genome view named on the structure alone is assembly enough', async () => {
  expect(
    await proteinsOf({
      structures: [
        { url, feature: transcript('trp53'), connectedViewId: 'mouse' },
      ],
    }),
  ).toEqual(['trp53 on mm10'])
})

test("with several assemblies and none named, a structure's own transcript takes the launch's sequence, with a warning", async () => {
  expect(
    await proteinsOf({
      userProvidedTranscriptSequence: 'MK',
      structures: [{ url, feature: transcript('t') }],
    }),
  ).toEqual(['MK'])
  expect(notify).toHaveBeenCalledOnce()
  expect(notify.mock.calls[0]?.[0]).toMatch(
    /"t" .*names none while the session holds several.*aligned to the launch's/,
  )
})

test("no transcript is translated for a protein written as '', an alignment given, or no feature", async () => {
  const pairwiseAlignment = {
    consensus: '|',
    alns: [
      { id: 'a', seq: 'M' },
      { id: 'b', seq: 'M' },
    ],
  } as const
  expect(
    await proteinsOf({
      connectedViewId: 'human',
      feature: transcript('t'),
      structures: [
        { url, userProvidedTranscriptSequence: '' },
        { url, pairwiseAlignment },
      ],
    }),
  ).toEqual(['', ''])
  opened.mockClear()
  expect(await proteinsOf({ url })).toEqual([''])
  expect(notify).not.toHaveBeenCalled()
})

test('a transcript nothing translates opens unmapped, with one warning saying why', async () => {
  const feature = transcript('t')
  expect(await proteinsOf({ feature, structures: [{ url }, { url }] })).toEqual(
    ['', ''],
  )
  expect(notify).toHaveBeenCalledOnce()
  expect(notify.mock.calls[0]?.[0]).toMatch(
    /"t" .*names none while the session holds several.*opens unmapped/,
  )

  opened.mockClear()
  notify.mockClear()
  expect(
    await proteinsOf(
      { url, feature: transcript('ncrna', false) },
      sessionOf('hg38'),
    ),
  ).toEqual([''])
  expect(notify.mock.calls[0]?.[0]).toMatch(/"ncrna".*opens unmapped/)
})
