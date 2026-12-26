import { afterEach, expect, test, vi } from 'vitest'

import { launchAnnotationView } from './launchAnnotationView'

import type * as TranscriptLinkage from './transcriptLinkage'
import type { AbstractSessionModel } from '@jbrowse/core/util'

const feature = { uniqueId: 't1', refName: 'chr17', start: 0, end: 9 }

vi.mock('./transcriptLinkage', async importActual => ({
  ...(await importActual<typeof TranscriptLinkage>()),
  resolveTranscriptLinkage: async () => ({
    resolved: { feature, userProvidedTranscriptSequence: 'MK' },
    connectedView: { assembly: 'hg38', loc: 'chr17:1-9' },
    assemblyName: 'hg38',
  }),
}))

afterEach(() => {
  vi.unstubAllGlobals()
})

test('a UniProt outage fails the launch before any view is added', async () => {
  vi.stubGlobal('fetch', async () => new Response('busy', { status: 503 }))
  const addView = vi.fn()
  const session = {
    views: [],
    addView,
    addTemporaryAssembly: vi.fn(),
    notifyError: vi.fn(),
  } as unknown as AbstractSessionModel
  const launch = { session, uniprotId: 'P04637', transcriptId: 'NM_000546.6' }
  await expect(launchAnnotationView(launch)).rejects.toThrow(/503/)
  expect(addView).not.toHaveBeenCalled()
})
