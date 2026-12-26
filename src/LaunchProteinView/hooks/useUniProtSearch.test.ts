// @vitest-environment jsdom
import { renderHook, waitFor } from '@testing-library/react'
import { searchUniProtEntries } from 'p2s_mapper'
import { expect, test, vi } from 'vitest'

import useUniProtSearch from './useUniProtSearch'

import type * as P2sMapper from 'p2s_mapper'

vi.mock('p2s_mapper', async importActual => ({
  ...(await importActual<typeof P2sMapper>()),
  searchUniProtEntries: vi.fn(async ({ geneName }: { geneName?: string }) => {
    if (geneName === 'OFFLINE') {
      throw new Error('UniProt did not answer')
    }
    return {
      entries: [{ accession: 'P04637', reviewed: true }],
      attemptedCount: 2,
      failedCount: 1,
    }
  }),
}))

test("a failed search lists none of the previous query's entries", async () => {
  const { result, rerender } = renderHook(
    ({ selectedQueryId }) => useUniProtSearch({ selectedQueryId }),
    { initialProps: { selectedQueryId: 'gene:TP53' } },
  )
  await waitFor(() => {
    expect(result.current.entries.map(e => e.accession)).toEqual(['P04637'])
  })
  expect(result.current.partialFailure).toBe(
    'UniProt lookup failed for 1 of 2 identifiers',
  )

  rerender({ selectedQueryId: 'gene:OFFLINE' })
  await waitFor(() => {
    expect(`${result.current.error}`).toMatch(/did not answer/)
  })
  expect(result.current.entries).toEqual([])
  expect(result.current.partialFailure).toBeUndefined()
})

// the gene's own id was searched beside whichever identifier was picked, and
// the gene-name answer is read only where no id finds a reviewed entry, so
// picking the gene name listed what the id found
test('an identifier picked by hand is the only one searched', async () => {
  const identifiers = {
    recognizedIds: ['ENST00000357654', 'CCDS11453'],
    geneId: 'ENSG00000012048.23',
    geneName: 'BRCA1',
  }
  const searched = async (selectedQueryId: string) => {
    vi.mocked(searchUniProtEntries).mockClear()
    renderHook(() => useUniProtSearch({ ...identifiers, selectedQueryId }))
    await waitFor(() => {
      expect(searchUniProtEntries).toHaveBeenCalledOnce()
    })
    return vi.mocked(searchUniProtEntries).mock.calls[0]?.[0]
  }
  expect(await searched('gene:BRCA1')).toEqual({
    recognizedIds: [],
    geneName: 'BRCA1',
  })
  expect(await searched('CCDS11453')).toEqual({
    recognizedIds: ['CCDS11453'],
  })
  expect(await searched('auto')).toEqual(identifiers)
})
