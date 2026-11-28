import { colord } from '@jbrowse/core/util/colord'

import {
  SCHEME_STOPS,
  rampDomain,
  sampleColorRamp,
} from '../../vendor/jbrowse-color/colorRamp'
import { DEFAULT_COLOR_SCHEME } from '../../vendor/jbrowse-color/colorSchemes'
import { quantileExtent } from '../../vendor/jbrowse-color/quantileExtent'
import { RAMP_LUT_ENTRIES } from '../../vendor/jbrowse-color/rampLutEntries'
import { rampMidT } from '../../vendor/jbrowse-color/rampMidT'
import { rowPaletteColorAt } from '../../vendor/jbrowse-color/rowPalette'
import {
  thresholdCuts,
  thresholdIndex,
  thresholdLabels,
} from '../../vendor/jbrowse-color/thresholdScale'

import type { ColorRampStop } from '../../vendor/jbrowse-color/colorRamp'
import type { ColorSchemeName } from '../../vendor/jbrowse-color/colorSchemes'

export interface Ramp {
  range?: readonly string[]
  scheme?: ColorSchemeName
  reverse?: boolean
}

/** A linear scale with both ends settled, as every painter reads one. */
export interface RampPaint extends Ramp {
  type: 'linear'
  domainMin: number
  domainMax: number
  domainMid?: number
  names?: readonly string[]
  invalid?: string
}

/** A threshold scale: ascending cuts and one color and name per interval. */
export interface ThresholdPaint {
  type: 'threshold'
  cuts: readonly number[]
  colors: readonly string[]
  names: readonly string[]
  descending?: boolean
  invalid?: string
}

/**
 * An ordinal scale with every value it paints dealt: `order` lists them,
 * `domain`'s first, `missing` is the level a residue with no value files
 * under, and `unknown` paints a value met after the deal.
 */
export interface OrdinalPaint {
  type: 'ordinal'
  order: readonly string[]
  colors: Readonly<Record<string, string>>
  names: Readonly<Record<string, string>>
  unknown?: string
  missing?: string
  invalid?: string
}

export type ScalePaint = RampPaint | ThresholdPaint | OrdinalPaint

/** The grey a residue the field holds no value for paints, while `invalid` is unset. */
export const NO_VALUE_CSS = '#cccccc'

export type Rgb = readonly [number, number, number]

export function rgbOf(css: string): Rgb {
  const { r, g, b } = colord(css).toRgb()
  return [r, g, b]
}

export function hexOf(css: string) {
  return colord(css).alpha(1).toHex()
}

function hexOfStop([r, g, b]: ColorRampStop) {
  return `#${[r, g, b].map(c => c.toString(16).padStart(2, '0')).join('')}`
}

function stopOf(css: string): ColorRampStop {
  const { r, g, b, a } = colord(css).toRgb()
  return [r, g, b, Math.round(a * 255)]
}

export function rampStops({ range, scheme, reverse }: Ramp) {
  const stops =
    range && range.length > 0
      ? range.map(stopOf)
      : SCHEME_STOPS[scheme ?? DEFAULT_COLOR_SCHEME]
  return reverse ? stops.toReversed() : stops
}

function lutColor(stops: readonly ColorRampStop[], t: number) {
  const last = RAMP_LUT_ENTRIES - 1
  return hexOfStop(sampleColorRamp(stops, Math.round(t * last) / last))
}

/** `n` colors evenly spaced along a ramp, from its low end. */
export function sampledRamp(ramp: Ramp, n: number) {
  const stops = rampStops(ramp)
  return Array.from({ length: n }, (_, i) =>
    lutColor(stops, n === 1 ? 0 : i / (n - 1)),
  )
}

function clampedFraction(min: number, max: number) {
  const span = max - min
  return (value: number) => {
    const t = span > 0 ? (value - min) / span : value > min ? 1 : 0
    return t > 1 ? 1 : t > 0 ? t : 0
  }
}

/**
 * The color a ramp paints a number: its fraction of the domain read through
 * the middle stop at `domainMid`, from a 256-entry table, as the host's GPU
 * and canvas painters read it.
 */
export function rampColorOf(scale: RampPaint) {
  const stops = rampStops(scale)
  const fraction = clampedFraction(scale.domainMin, scale.domainMax)
  const mid = scale.domainMid === undefined ? 0.5 : fraction(scale.domainMid)
  return (value: number) =>
    lutColor(
      stops,
      rampMidT(
        Number.isFinite(value) ? fraction(value) : value > 0 ? 1 : 0,
        mid,
      ),
    )
}

/**
 * A ramp's domain: each end `domainMin` or `domainMax` pins, else the
 * extent of `values` at `quantile`, 1 their extremes.
 */
export function rampEnds(
  {
    domainMin,
    domainMax,
    quantile,
  }: { domainMin?: number; domainMax?: number; quantile?: number },
  values: readonly number[],
) {
  return rampDomain(
    domainMin,
    domainMax,
    quantileExtent(values, values.length, quantile),
  )
}

/**
 * Each interval's color: `range`'s, else `scheme` sampled once per interval,
 * and any left over sampled from the default ramp.
 */
export function thresholdColors(intervals: number, ramp: Ramp) {
  const listed =
    ramp.range && ramp.range.length > 0
      ? ramp.range.map(hexOf)
      : ramp.scheme
        ? sampledRamp(ramp, intervals)
        : []
  const fill = listed.length < intervals ? sampledRamp({}, intervals) : []
  return Array.from(
    { length: intervals },
    (_, i) => listed[i] ?? fill[i] ?? NO_VALUE_CSS,
  )
}

export function thresholdPaint({
  domain = [],
  range,
  scheme,
  reverse,
  names = [],
  descending,
  invalid,
}: {
  domain?: readonly (string | number)[]
  names?: readonly string[]
  descending?: boolean
  invalid?: string
} & Ramp): ThresholdPaint {
  const cuts = thresholdCuts(domain)
  const labels = thresholdLabels(cuts)
  return {
    type: 'threshold',
    cuts,
    colors: thresholdColors(labels.length, { range, scheme, reverse }),
    names: labels.map((label, i) => names[i] ?? label),
    descending,
    invalid,
  }
}

/**
 * A color for every value in `order`, as the host's ordinal scale deals
 * them: a value `domain` lists takes its `range` entry, and every other
 * value, first seen first, the next of the `range` entries past the domain
 * and then the row palette. A set `unknown` takes every other value instead,
 * or none where it is `''`.
 */
export function dealColors(
  order: Iterable<string>,
  {
    domain,
    range,
    unknown,
  }: { domain: readonly string[]; range: readonly string[]; unknown?: string },
) {
  const colors = new Map<string, string>()
  domain.forEach((value, i) => {
    const color = range[i]
    if (color !== undefined) {
      colors.set(value, color)
    }
  })
  const spare = range.slice(domain.length)
  let next = 0
  for (const value of order) {
    if (!colors.has(value)) {
      if (unknown === undefined) {
        colors.set(
          value,
          next < spare.length
            ? spare[next]!
            : rowPaletteColorAt(next - spare.length),
        )
        next++
      } else if (unknown !== '') {
        colors.set(value, unknown)
      }
    }
  }
  return colors
}

export function ordinalPaint(
  observed: Iterable<string>,
  {
    domain = [],
    range = [],
    names = [],
    unknown,
    missing,
    invalid,
  }: {
    domain?: readonly string[]
    range?: readonly string[]
    names?: readonly string[]
    unknown?: string
    missing?: string
    invalid?: string
  },
): OrdinalPaint {
  const order = [...new Set([...domain, ...observed])]
  const colors = dealColors(order, { domain, range, unknown })
  return {
    type: 'ordinal',
    order: order.filter(value => colors.has(value)),
    colors: Object.fromEntries(
      [...colors].map(([value, color]) => [value, hexOf(color)]),
    ),
    names: Object.fromEntries(
      domain.flatMap((value, i) => {
        const name = names[i]
        return name === undefined ? [] : [[value, name]]
      }),
    ),
    unknown: unknown ? hexOf(unknown) : undefined,
    missing,
    invalid: invalid ? hexOf(invalid) : undefined,
  }
}

function numberOf(value: unknown) {
  return typeof value === 'number' && !Number.isNaN(value) ? value : undefined
}

function isMissing(value: unknown) {
  return value === undefined || value === null || value === ''
}

function ordinalPainter({ colors, unknown, missing, invalid }: OrdinalPaint) {
  return (value: unknown) => {
    const key = isMissing(value) ? missing : String(value)
    return key === undefined || (key === missing && invalid)
      ? invalid
      : (colors[key] ?? unknown)
  }
}

function thresholdPainter({ cuts, colors, invalid }: ThresholdPaint) {
  return (value: unknown) => {
    const v = numberOf(value)
    return v === undefined ? invalid : colors[thresholdIndex(v, cuts)]
  }
}

function rampPainter(scale: RampPaint) {
  const ramp = rampColorOf(scale)
  return (value: unknown) => {
    const v = numberOf(value)
    return v === undefined ? scale.invalid : ramp(v)
  }
}

/**
 * The CSS color a scale paints a residue's value: `invalid` for a residue
 * with no value, which is undefined where `invalid` is unset and the painter
 * keeps its own grey.
 */
export function cssPainterOf(
  scale: ScalePaint,
): (value: unknown) => string | undefined {
  return scale.type === 'ordinal'
    ? ordinalPainter(scale)
    : scale.type === 'threshold'
      ? thresholdPainter(scale)
      : rampPainter(scale)
}
