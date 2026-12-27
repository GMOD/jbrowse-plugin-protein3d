import React from 'react'

// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test, vi } from 'vitest'

import StructureList from './StructureList'

function renderList(empty: boolean) {
  const onSearchBySequence = vi.fn<() => void>()
  render(
    React.createElement(StructureList, {
      rows: [],
      geneName: 'SOD1',
      empty,
      sourceFailed: false,
      checked: [],
      uniprotLength: 1,
      onToggle: () => {},
      onSearchBySequence,
    }),
  )
  return onSearchBySequence
}

// loggerhead SOD1: no UniProt entry by id or name, and Foldseek finds its model
test('a gene with no structures offers the search by sequence', () => {
  const onSearchBySequence = renderList(true)
  fireEvent.click(screen.getByTestId('search-by-sequence'))
  expect(onSearchBySequence).toHaveBeenCalledOnce()
})

test('a list still being found offers no search', () => {
  renderList(false)
  expect(screen.queryByTestId('search-by-sequence')).toBeNull()
})
