// @vitest-environment jsdom
import { SimpleFeature } from '@jbrowse/core/util'
import { act, renderHook } from '@testing-library/react'
import { expect, test, vi } from 'vitest'

import useStructureLaunch from './useStructureLaunch'

const transcripts = ['a', 'b'].map(uniqueId => ({
  uniqueId,
  refName: 'chr1',
  start: 0,
  end: 9,
  type: 'mRNA',
  subfeatures: [
    {
      uniqueId: `${uniqueId}-cds`,
      refName: 'chr1',
      start: 0,
      end: 9,
      type: 'CDS',
    },
  ],
}))
const feature = new SimpleFeature({
  uniqueId: 'g',
  refName: 'chr1',
  start: 0,
  end: 9,
  type: 'gene',
  subfeatures: transcripts,
})

vi.mock('./useIsoformProteinSequences', () => ({
  default: () => ({
    isLoading: false,
    isoformSequences: { a: { seq: 'MKTAYIAK' }, b: { seq: 'MKRLASGH' } },
  }),
}))

const model = (accession: string) => ({
  key: 'alphafold',
  kind: 'alphafold' as const,
  model: { accession, url: `https://example.org/${accession}.cif` },
})

// every AlphaFold row has one key, so the pick made against one entry's model
// outlived the switch to another's
test("a transcript picked by hand lasts until the first structure changes, another entry's model included", () => {
  const { result, rerender } = renderHook(
    ({ accession }) =>
      useStructureLaunch({ structures: [model(accession)], feature }),
    { initialProps: { accession: 'P11111' } },
  )
  const ranked = result.current.selectedTranscriptId
  const other = ranked === 'a' ? 'b' : 'a'
  act(() => {
    result.current.setSelectedTranscriptId(other)
  })
  rerender({ accession: 'P11111' })
  expect(result.current.selectedTranscriptId).toBe(other)
  rerender({ accession: 'P22222' })
  expect(result.current.selectedTranscriptId).toBe(ranked)
})
