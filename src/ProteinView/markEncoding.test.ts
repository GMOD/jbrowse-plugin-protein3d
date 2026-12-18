import { expect, test } from 'vitest'

import { encodedColor, valueText } from './markEncoding'

test('a CSS color paints as the opaque hex Mol* reads', () => {
  expect(encodedColor({ color: { value: 'crimson' } }, '#000000')).toBe(
    '#dc143c',
  )
  expect(
    encodedColor({ color: { value: 'rgba(0, 128, 0, 0.5)' } }, '#000000'),
  ).toBe('#008000')
  expect(encodedColor({ color: { value: '#2e9e6b' } }, '#000000')).toBe(
    '#2e9e6b',
  )
  expect(encodedColor(undefined, '#f28e2b')).toBe('#f28e2b')
})

test('a residue writes a string as it is, a whole number whole, and any other to two significant digits', () => {
  expect(
    [
      'ARG',
      248,
      45.2,
      99.97,
      0.873,
      -1.328,
      1234.56,
      0,
      ' ',
      '',
      undefined,
      Number.NaN,
    ].map(valueText),
  ).toEqual([
    'ARG',
    '248',
    '45',
    '100',
    '0.87',
    '-1.3',
    '1235',
    '0',
    undefined,
    undefined,
    undefined,
    undefined,
  ])
})
