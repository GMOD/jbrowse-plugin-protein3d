import { SimpleFeature } from '@jbrowse/core/util'
import { expect, test, vi } from 'vitest'

import { fetchTrackScores } from './trackScoresSource'

import type { AbstractSessionModel } from '@jbrowse/core/util'

vi.mock('../trackConfigNode', () => ({
  trackConfigNode: (_session: unknown, conf: unknown) => conf,
}))

const transcript = new SimpleFeature({
  uniqueId: 'tx',
  refName: 'chr1',
  start: 100,
  end: 106,
  strand: 1,
  type: 'mRNA',
  subfeatures: [
    {
      uniqueId: 'cds',
      refName: 'chr1',
      start: 100,
      end: 106,
      strand: 1,
      phase: 0,
      type: 'CDS',
    },
  ],
})

function counts(track: Record<string, unknown>) {
  const session = {
    getTrackById: () => ({ trackId: 'cohort', adapter: {}, ...track }),
    assemblyManager: {
      waitForAssembly: async () => ({
        name: 'hg38',
        aliases: ['GRCh38'],
        getCanonicalRefName: (refName: string) => refName,
      }),
    },
    rpcManager: {
      call: async () => [
        new SimpleFeature({
          uniqueId: 'v',
          refName: 'chr1',
          start: 104,
          end: 105,
        }),
      ],
    },
  } as unknown as AbstractSessionModel
  return fetchTrackScores({
    session,
    trackId: 'cohort',
    stat: 'count',
    feature: transcript,
    assemblyName: 'hg38',
  })
}

test('a track on another assembly is refused, naming both', async () => {
  await expect(counts({ assemblyNames: ['mm39'] })).rejects.toThrow(
    'Track "cohort" is on mm39, not hg38',
  )
})

test("a track naming the assembly's alias is read", async () => {
  expect([...(await counts({ assemblyNames: ['GRCh38'] }))]).toEqual([
    [0, 0],
    [1, 1],
  ])
})

test('a track naming no assembly is on every one', async () => {
  expect([...(await counts({}))]).toEqual([
    [0, 0],
    [1, 1],
  ])
})
