import {
  fieldScaleOf,
  presetOf,
  withPreset,
} from '../../vendor/jbrowse-color/colorScale'
import { COLOR_SCHEMES } from '../../vendor/jbrowse-color/colorSchemes'
import { featureFilterLabel } from '../featureFields'
import {
  NO_VALUE_CSS,
  cssPainterOf,
  hexOf,
  ordinalPaint,
  rampEnds,
  thresholdPaint,
} from './paint'
import {
  PROTEIN_FIELDS,
  PROTEIN_FIELD_PRESETS,
  isProteinField,
} from './presets'
import { lookupColumns } from './setting'

import type {
  ColorSlots,
  FieldPreset,
  FieldPresets,
} from '../../vendor/jbrowse-color/colorScale'
import type { ScalePaint } from './paint'
import type { ColorSetting, LookupAggregate, TrackLookup } from './setting'

/** The connected alignment's domains as its color names them. */
export interface AlignmentDomainLevels {
  domain: readonly string[]
  range: readonly string[]
  names: readonly string[]
}

function lookupTitle(
  step: TrackLookup,
  { op, field = 'score' }: LookupAggregate,
  trackName: string,
) {
  const reads =
    op === 'count' ? 'features per codon' : `${op} ${field} per codon`
  const where = step.from.filter?.length
    ? ` where ${featureFilterLabel(step.from.filter)}`
    : ''
  return `${trackName} (${reads}${where})`
}

/**
 * The presets the view's color reads under: each protein field's, the
 * connected alignment's domains, the exon numbering's title, and one per
 * lookup column, a linear ramp titled by what it reads. A column's preset
 * wins over a host preset of the same name.
 */
export function viewPresets(
  setting: ColorSetting,
  {
    alignmentDomains,
    exonTitle,
    trackName = trackId => trackId,
  }: {
    alignmentDomains?: AlignmentDomainLevels
    exonTitle?: string
    trackName?: (trackId: string) => string
  } = {},
): FieldPresets {
  const columns = lookupColumns(setting.transform).map(
    (column): [string, FieldPreset] => [
      column.name,
      {
        scale: { type: 'linear' },
        legend: {
          title:
            column.kind === 'track'
              ? lookupTitle(
                  column.step,
                  column.aggregate,
                  trackName(column.step.from.trackId),
                )
              : column.name === 'value'
                ? 'Residue values'
                : column.name,
        },
      },
    ],
  )
  return {
    ...PROTEIN_FIELD_PRESETS,
    alignmentDomain: {
      scale: { type: 'ordinal', ...alignmentDomains },
      legend: { title: 'Domains from the alignment' },
    },
    exon: {
      scale: { type: 'ordinal' },
      legend: { title: exonTitle ?? 'Exon' },
    },
    ...Object.fromEntries(columns),
  }
}

/**
 * What the view knows of a field's values across its structures: the
 * values an ordinal scale deals, first seen first, and the numbers a ramp's
 * open ends follow.
 */
export interface FieldValues {
  observed?: readonly string[]
  numbers?: readonly number[]
}

export type ResolvedColor =
  | { kind: 'value'; color: string }
  | { kind: 'field'; field: string; paint: ScalePaint; title: string }

function strings(list: readonly unknown[] | undefined) {
  return (list ?? []).filter(entry => typeof entry === 'string')
}

function schemeOf(scheme: string | undefined) {
  return COLOR_SCHEMES.find(name => name === scheme)
}

function scalePaint(
  color: ColorSlots,
  type: string,
  preset: FieldPreset<string>,
  { observed = [], numbers = [] }: FieldValues,
): ScalePaint {
  const scale = color.scale ?? {}
  const ramp = {
    range: strings(scale.range),
    scheme: schemeOf(scale.scheme),
    reverse: scale.reverse,
  }
  const names = strings(scale.names)
  const invalid = scale.invalid ? hexOf(scale.invalid) : undefined
  const domain = (scale.domain ?? []).map(String)
  const [domainMin, domainMax] = rampEnds(
    { domainMin: scale.domainMin, domainMax: scale.domainMax },
    numbers,
  )
  return type === 'ordinal'
    ? ordinalPaint(observed, {
        domain,
        range: ramp.range,
        names,
        unknown: scale.unknown,
        missing: preset.missing,
        invalid,
      })
    : type === 'threshold'
      ? thresholdPaint({
          ...ramp,
          domain,
          names,
          descending: color.legend?.descending,
          invalid,
        })
      : {
          type: 'linear',
          ...ramp,
          domainMin,
          domainMax,
          domainMid: scale.domainMid,
          names,
          invalid,
        }
}

/**
 * The color a setting paints: a constant, or its field through the scale
 * its preset and members settle, over the values the view holds. Undefined
 * while it names neither, which leaves Mol*'s own coloring.
 */
export function resolvedColor(
  setting: ColorSetting,
  presets: FieldPresets,
  values: FieldValues = {},
): ResolvedColor | undefined {
  const written = setting.encoding.color
  const field = written?.field
  const color = written && field ? withPreset(written, presets) : written
  const type = color?.scale?.type ?? fieldScaleOf(presets, field ?? '')
  return field && color
    ? {
        kind: 'field',
        field,
        paint: scalePaint(
          color,
          type === 'log' || type === 'symlog' ? 'linear' : type,
          presetOf(presets, field),
          values,
        ),
        title:
          color.legend?.title ??
          (isProteinField(field) ? PROTEIN_FIELDS[field] : field),
      }
    : color?.value
      ? { kind: 'value', color: hexOf(color.value) }
      : undefined
}

export interface KeyEntry {
  label: string
  color: string
}

export type ColorKey =
  | {
      kind: 'ramp'
      title: string
      minLabel: string
      maxLabel: string
      colors: string[]
      noValue?: KeyEntry
    }
  | { kind: 'table'; title: string; entries: KeyEntry[] }

const RAMP_KEY_STOPS = 11

function endLabel(value: number) {
  return `${Number(value.toPrecision(3))}`
}

function groupedEntries(
  order: readonly string[],
  colorOf: (value: string) => string | undefined,
  label: (values: readonly string[]) => string,
) {
  const byColor = new Map<string, string[]>()
  for (const value of order) {
    const color = colorOf(value)
    if (color !== undefined) {
      byColor.set(color, [...(byColor.get(color) ?? []), value])
    }
  }
  return [...byColor].map(([color, values]) => ({
    label: label(values),
    color,
  }))
}

function rampKey(
  paint: Extract<ScalePaint, { type: 'linear' }>,
  title: string,
  noValue: KeyEntry | undefined,
): ColorKey {
  const { domainMin, domainMax, names = [] } = paint
  const css = cssPainterOf(paint)
  const span = domainMax - domainMin
  return {
    kind: 'ramp',
    title,
    minLabel: names[0] ?? endLabel(domainMin),
    maxLabel: names[1] ?? endLabel(domainMax),
    colors: Array.from(
      { length: RAMP_KEY_STOPS },
      (_, i) =>
        css(domainMin + (span * i) / (RAMP_KEY_STOPS - 1)) ?? NO_VALUE_CSS,
    ),
    noValue,
  }
}

function tableKey(
  paint: Exclude<ScalePaint, { type: 'linear' }>,
  title: string,
  noValue: KeyEntry | undefined,
  groupLabel?: (values: readonly string[]) => string,
): ColorKey {
  const entries =
    paint.type === 'threshold'
      ? paint.names.map((label, i) => ({ label, color: paint.colors[i]! }))
      : groupedEntries(
          paint.order,
          value => paint.colors[value],
          groupLabel ??
            (values => values.map(v => paint.names[v] ?? v).join(', ')),
        )
  return {
    kind: 'table',
    title,
    entries: [
      ...(paint.type === 'threshold' && paint.descending
        ? entries.toReversed()
        : entries),
      ...(paint.type === 'ordinal' && paint.unknown
        ? [{ label: 'Other', color: paint.unknown }]
        : []),
      ...(noValue ? [noValue] : []),
    ],
  }
}

/**
 * A resolved color's key: a ramp's ends and stops, or one row per threshold
 * interval or per ordinal color, the values one color paints named
 * together. `noValue` adds the row of residues the field holds no value
 * for, in `invalid` where it is set.
 */
export function colorKeyOf(
  { paint, title }: Extract<ResolvedColor, { kind: 'field' }>,
  {
    noValue = false,
    groupLabel,
  }: {
    noValue?: boolean
    groupLabel?: (values: readonly string[]) => string
  } = {},
): ColorKey {
  const noValueEntry =
    noValue || paint.invalid
      ? { label: 'No value', color: paint.invalid ?? NO_VALUE_CSS }
      : undefined
  return paint.type === 'linear'
    ? rampKey(paint, title, noValueEntry)
    : tableKey(paint, title, noValueEntry, groupLabel)
}
