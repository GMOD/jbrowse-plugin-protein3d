import { expect, test } from 'vitest'

import { toStructure } from '../test_data/positionLookups'
import { residueValuesStatus } from './residueValuesStatus'

const byPosition = (values: Record<number, number | string>) =>
  new Map(Object.entries(values).map(([k, v]) => [Number(k) - 1, v]))

const entity = { entityId: '1', seqIds: [1, 2, 3, 4] }

test('places the values through the transcript to structure map', () => {
  const status = residueValuesStatus({
    values: byPosition({ 1: 10, 2: 20, 3: 30 }),
    entity,
    transcriptToStructure: toStructure({ 0: 0, 1: 1, 2: 3 }),
  })
  expect(status.placed?.entityId).toBe('1')
  expect([...status.placed!.byLabelSeqId]).toEqual([
    [1, 10],
    [2, 20],
    [4, 30],
  ])
})

test('waits for the alignment without a message', () => {
  expect(
    residueValuesStatus({
      values: byPosition({ 1: 1 }),
      entity,
      transcriptToStructure: undefined,
    }),
  ).toEqual({})
})

test('says so when no value lands on the structure', () => {
  expect(
    residueValuesStatus({
      values: byPosition({ 90: 1 }),
      entity,
      transcriptToStructure: toStructure({ 0: 0 }),
    }).message,
  ).toMatch(/None of the values/)
  expect(
    residueValuesStatus({
      values: undefined,
      entity,
      transcriptToStructure: toStructure({}),
    }).message,
  ).toMatch(/No values/)
})
