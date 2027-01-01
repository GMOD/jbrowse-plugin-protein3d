import { expect, test } from 'vitest'

import { PAX6_CANONICAL, PAX6_ISOFORM_B } from '../test_data/pax6'
import { makeTranscriptLifts } from './transcriptLift'

const canonical = PAX6_CANONICAL.seq
const isoformB = PAX6_ISOFORM_B.seq

test('one translation is numbered as itself, its stop aside', () => {
  const lift = makeTranscriptLifts()(canonical, `${canonical}*`)
  expect(lift(300)).toBe(300)
})

test('an isoform lifts to the other past the residues only one holds', () => {
  const lifts = makeTranscriptLifts()
  const toB = lifts(canonical, isoformB)
  const toCanonical = lifts(isoformB, canonical)
  expect([0, 46, 47, 421].map(toB)).toEqual([0, 46, 61, 435])
  expect([0, 46, 47, 60, 61, 435].map(toCanonical)).toEqual([
    0,
    46,
    undefined,
    undefined,
    47,
    421,
  ])
})

// adenylate kinase (P69441's first 60 residues), whose best local alignment
// with PAX6 pairs a few dozen residues by chance
test('unrelated proteins lift nowhere, either way', () => {
  const adk = 'MRIILLGAPGAGKGTQAQFIMEKYGIPQISTGDMLRAAVKSGSELGKQAKDIMDAGKLVT'
  const lifts = makeTranscriptLifts()
  const positions = Array.from(canonical, (_, i) => i)
  expect(positions.map(lifts(adk, canonical)).some(p => p !== undefined)).toBe(
    false,
  )
  expect(positions.map(lifts(canonical, adk)).some(p => p !== undefined)).toBe(
    false,
  )
})
