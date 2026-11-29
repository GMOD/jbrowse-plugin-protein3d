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

export interface RampPaint extends Ramp {
  type: 'linear'
  domainMin: number
  domainMax: number
  domainMid?: number
  names?: readonly string[]
  invalid?: string
}

export interface ThresholdPaint {
  type: 'threshold'
  cuts: readonly number[]
  colors: readonly string[]
  names: readonly string[]
  descending?: boolean
  invalid?: string
}

/**
 * `keyed` lists the values the key names, each in a color of its own;
 * `missing` is the level a residue with no value files under.
 */
export interface OrdinalPaint {
  type: 'ordinal'
  keyed: readonly string[]
  colors: Readonly<Record<string, string>>
  names: Readonly<Record<string, string>>
  unknown?: string
  missing?: string
  invalid?: string
}

export type ScalePaint = RampPaint | ThresholdPaint | OrdinalPaint

export const NO_VALUE_CSS = '#cccccc'

/** Paints every residue `color`, as a field no residue holds a value of. */
export function constantPaint(color?: string): OrdinalPaint {
  return { type: 'ordinal', keyed: [], colors: {}, names: {}, invalid: color }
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

// through a 256-entry table, as the host's GPU and canvas painters read one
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

export function thresholdColors(intervals: number, ramp: Ramp) {
  const listed =
    ramp.range && ramp.range.length > 0
      ? ramp.range.map(hexOf)
      : ramp.scheme
        ? sampledRamp(ramp, intervals)
        : []
  return sampledRamp({}, intervals).map((fill, i) => listed[i] ?? fill)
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

// as the host's dealRowColors: listed values their range entry, the rest
// first seen first the spare range and then the row palette, or `unknown`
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

/**
 * The key names every value a closed vocabulary lists, else only the values
 * met; a value `unknown` paints joins its one row.
 */
export function ordinalPaint(
  observed: readonly string[],
  {
    domain = [],
    range = [],
    names = [],
    unknown,
    missing,
    invalid,
    closed = false,
  }: {
    domain?: readonly string[]
    range?: readonly string[]
    names?: readonly string[]
    unknown?: string
    missing?: string
    invalid?: string
    closed?: boolean
  },
): OrdinalPaint {
  const order = [...new Set([...domain, ...observed])]
  const colors = dealColors(order, { domain, range, unknown })
  const own = new Set(
    unknown === undefined
      ? colors.keys()
      : domain.filter((_, i) => range[i] !== undefined),
  )
  return {
    type: 'ordinal',
    keyed: order.filter(
      value => own.has(value) && (closed || observed.includes(value)),
    ),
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

export function numberOf(value: unknown) {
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

/** Undefined for a residue with no value while `invalid` is unset. */
export function cssPainterOf(
  scale: ScalePaint,
): (value: unknown) => string | undefined {
  return scale.type === 'ordinal'
    ? ordinalPainter(scale)
    : scale.type === 'threshold'
      ? thresholdPainter(scale)
      : rampPainter(scale)
}
