import { expect, test } from 'vitest'

import { markLegend } from './markLegend'

const activeSite = { title: 'active site' }

test('marks whose color has the same legend title share one entry, in the color of the first', () => {
  expect(
    markLegend([
      {
        site: 'A:57',
        encoding: { color: { value: '#d62728', legend: activeSite } },
      },
      {
        site: 'A:102',
        encoding: { color: { value: '#1f77b4', legend: activeSite } },
      },
      {
        site: 'A:195',
        mark: 'text',
        encoding: {
          text: { value: 'Ser195' },
          color: { value: '#2ca02c', legend: { title: 'catalytic' } },
        },
      },
    ]),
  ).toEqual([
    { label: 'active site', color: '#d62728' },
    { label: 'catalytic', color: '#2ca02c' },
  ])
})

test('a mark without a legend title has no entry, nor one colored by a field, which keys itself', () => {
  expect(markLegend([{ site: 'A:57' }])).toEqual([])
  expect(
    markLegend([
      {
        filter: [{ field: 'plddt', lt: 50 }],
        encoding: { color: { field: 'plddt', legend: { title: 'pLDDT' } } },
      },
    ]),
  ).toEqual([])
  expect(markLegend(undefined)).toEqual([])
})
