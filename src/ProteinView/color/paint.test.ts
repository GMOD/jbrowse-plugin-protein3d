import {
  rampDomain,
  rampLutOf,
  stopsFromRampLut,
} from '@jbrowse/core/util/colorRamp'
import { continuousColorScale } from '@jbrowse/core/util/markEncoding'
import { scaleExtent } from '@jbrowse/core/util/quantileExtent'
import { thresholdPalette } from '@jbrowse/core/util/thresholdScale'
import { dealRowColors } from '@jbrowse/display-kit/colorConfigSchema'

import {
  cssPainterOf,
  dealColors,
  hexOf,
  rampEnds,
  thresholdPaint,
} from './paint'

import type { ColorSchemeName } from '../../vendor/jbrowse-color/colorSchemes'

// The host devDependency is the release the plugin builds against, so these
// cases hold to what it paints. Ramp `names` and `invalid` off ordinal land in
// a later host release, as does the row palette's pale lap stopping short of
// white; add cases for them with the devDependency bump.

function hexOfAbgr(abgr: number) {
  return `#${[abgr & 0xff, (abgr >>> 8) & 0xff, (abgr >>> 16) & 0xff]
    .map(c => c.toString(16).padStart(2, '0'))
    .join('')}`
}

function hostRamp(
  ramp: {
    domainMin: number
    domainMax: number
    domainMid?: number
    range?: string[]
    scheme?: ColorSchemeName
    reverse?: boolean
  },
  value: number,
) {
  const { colorOf } = continuousColorScale(
    { field: 'v', scale: 'linear', ...ramp },
    [ramp.domainMin, ramp.domainMax],
  )
  return hexOfAbgr(colorOf(value))
}

const RAMPS = [
  { domainMin: 0, domainMax: 1 },
  {
    domainMin: -4.5,
    domainMax: 4.5,
    domainMid: 0,
    range: ['#3366cc', '#f7f7f7', '#e68c28'],
  },
  {
    domainMin: 0,
    domainMax: 1,
    domainMid: 0.2,
    range: ['#2c7bb6', '#ffffff', '#d7191c'],
  },
  { domainMin: 0, domainMax: 10, scheme: 'magma' as const, reverse: true },
  { domainMin: 3, domainMax: 3, range: ['red', 'blue'] },
]

const VALUES = [-10, -4.5, -1, 0, 0.1, 0.2, 0.5, 0.77, 1, 3, 4.5, 7, 10, 100]

describe('the painter matches the host', () => {
  it.each(RAMPS)('- a linear ramp over %o', ramp => {
    const paint = cssPainterOf({ type: 'linear', ...ramp })
    for (const value of VALUES) {
      expect(paint(value)).toBe(hostRamp(ramp, value))
    }
  })

  it('- open ramp ends over the data, at the extremes and clipped per sign', () => {
    const values = [-3, -0.2, 0.1, 0.4, 0.5, 0.9, 2, 8, 50]
    for (const quantile of [1, 0.98, 0.9]) {
      for (const pinned of [
        {},
        { domainMin: 0 },
        { domainMax: 1 },
        { domainMin: 60 },
      ]) {
        expect(rampEnds({ ...pinned, quantile }, values)).toEqual(
          rampDomain(
            pinned.domainMin,
            pinned.domainMax,
            scaleExtent(values, values.length, 'linear', quantile),
          ),
        )
      }
    }
  })

  it('- threshold intervals from range, and the default ramp past its end', () => {
    for (const range of [
      undefined,
      ['#fee5d9', '#fcae91', '#fb6a4a', '#de2d26', '#a50f15'],
      ['tomato', 'cornflowerblue'],
    ]) {
      const paint = thresholdPaint({ domain: ['1', '2', '3', '4'], range })
      expect(paint.colors).toEqual(thresholdPalette(5, range).map(hexOf))
    }
  })

  it('- threshold intervals sampled from a scheme', () => {
    const paint = thresholdPaint({ domain: [10, 20], scheme: 'reds' })
    expect(paint.colors).toEqual(
      stopsFromRampLut(rampLutOf({ scheme: 'reds' }), 3).map(s =>
        hexOf(s.color),
      ),
    )
  })

  it('- the ordinal deal through the row palette and its deep lap', () => {
    const order = [
      'b',
      'x',
      'a',
      ...Array.from({ length: 15 }, (_, i) => `v${i}`),
    ]
    for (const entries of [
      { domain: [], range: [] },
      { domain: ['a', 'b'], range: ['#111111', '#222222', '#333333'] },
      { domain: ['a'], range: ['#111111'], unknown: '#999999' },
      { domain: ['a'], range: ['#111111'], unknown: '' },
    ]) {
      expect(dealColors(order, entries)).toEqual(dealRowColors(order, entries))
    }
  })
})
