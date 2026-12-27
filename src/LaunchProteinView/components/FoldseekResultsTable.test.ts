import React from 'react'

// @vitest-environment jsdom
import { SimpleFeature } from '@jbrowse/core/util'
import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'

import FoldseekResultsTable from './FoldseekResultsTable'

import type { AbstractSessionModel } from '@jbrowse/core/util'

function renderHits(probs: number[]) {
  render(
    React.createElement(FoldseekResultsTable, {
      results: {
        query: { header: 'query', sequence: 'MATVKAVCVLK' },
        results: [
          {
            db: 'afdb_swissprot',
            alignments: [
              probs.map((prob, i) => ({
                target: `AF-P8017${i}-F1-model_v6 Superoxide dismutase [Cu-Zn]`,
                seqId: 99.4,
                prob,
              })),
            ],
          },
        ],
      },
      session: {} as AbstractSessionModel,
      view: { id: 'lgv', assemblyNames: [] } as never,
      feature: new SimpleFeature({
        uniqueId: 'sod1',
        refName: 'chr1',
        start: 0,
        end: 10,
      }),
      onClose: () => {},
    }),
  )
}

test('a search by sequence, which has no probabilities, shows no column of 0%', () => {
  renderHits([0, 0])
  expect(screen.queryByText('Prob')).toBeNull()
  expect(screen.getAllByText('99.4%')).toHaveLength(2)
})

test('probabilities Foldseek does give are listed', () => {
  renderHits([0.98, 0])
  expect(screen.getByText('Prob')).toBeTruthy()
  expect(screen.getByText('98.0%')).toBeTruthy()
})
