import { expect, test } from 'vitest'

import { rankIsoforms, rankedTranscriptId } from './isoformRanking'

const FRAGMENT = 'MKTAYIAKQRQISFVKSHFSRQLEERLGLIEVQ'
const isoforms = [
  { id: 'mane', seq: `MAAAAAAAAA${FRAGMENT}GGGGGGGG*` },
  { id: 'longer', seq: `MAAAAAAAAACCCCCCCC${FRAGMENT}GGGGGGGG*` },
]
const best = (structure: string[] | undefined, flagged?: string) =>
  rankedTranscriptId(rankIsoforms(isoforms, structure).ranking, flagged)

test('the MANE transcript breaks a tie between isoforms that hold all of a fragment', () => {
  expect(best([FRAGMENT])).toBe('longer')
  expect(best([FRAGMENT], 'mane')).toBe('mane')
})

test('an isoform that aligns better, or matches exactly, beats the MANE transcript', () => {
  expect(best([`CCCCCCCC${FRAGMENT}`], 'mane')).toBe('longer')
  expect(best([isoforms[1]!.seq], 'mane')).toBe('longer')
})

test('the MANE transcript leads with no structure to rank against', () => {
  expect(best(undefined, 'mane')).toBe('mane')
})
