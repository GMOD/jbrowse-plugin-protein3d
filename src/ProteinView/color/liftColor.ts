import { isRecord } from '../../LaunchProteinView/utils/isRecord'
import {
  DEFAULT_COLOR_SETTING,
  aggregateColumn,
  checkedColorSetting,
  settingRefusals,
} from './setting'

import type { LookupAggregate, LookupOp } from './setting'

/** The `colorScheme` names 1.35 and earlier wrote, by the field each colors. */
const COLOR_SCHEME_FIELDS: Record<string, string | undefined> = {
  'plddt-confidence': 'plddt',
  'chain-id': 'chain',
  'secondary-structure': 'secondaryStructure',
  hydrophobicity: 'hydrophobicity',
  'residue-name': 'residueName',
  uncertainty: 'bFactor',
  'molecule-type': 'moleculeType',
  'mapped-chain': 'mappedChain',
  alphamissense: 'alphaMissense',
  clinvar: 'clinvarPathogenicCount',
  'alignment-domains': 'alignmentDomain',
}

const SETTING_KEYS = ['color', 'colorScheme', 'encoding', 'transform']

const STATS: readonly LookupOp[] = ['mean', 'max', 'min', 'count']

function definedEntries(record: Record<string, unknown>) {
  return Object.fromEntries(
    Object.entries(record).filter(([, value]) => value !== undefined),
  )
}

function nonEmpty(record: Record<string, unknown>) {
  const defined = definedEntries(record)
  return Object.keys(defined).length > 0 ? defined : undefined
}

function numberOf(value: unknown) {
  return typeof value === 'number' ? value : undefined
}

function flatScale(color: Record<string, unknown>) {
  const min = numberOf(color.domainMin)
  const max = numberOf(color.domainMax)
  const reversed = min !== undefined && max !== undefined && min > max
  return nonEmpty({
    type: color.scale,
    domain: Array.isArray(color.domain) ? color.domain.map(String) : undefined,
    range: color.range,
    names: color.labels,
    domainMin: reversed ? max : min,
    domainMax: reversed ? min : max,
    domainMid: color.domainMid,
    reverse: reversed ? true : undefined,
  })
}

function trackLookup(color: Record<string, unknown>) {
  const op = STATS.find(stat => stat === color.stat) ?? 'mean'
  const aggregate: LookupAggregate =
    op === 'count'
      ? { op }
      : {
          op,
          field:
            typeof color.scoreField === 'string' ? color.scoreField : 'score',
        }
  return {
    column: aggregateColumn(aggregate),
    step: {
      type: 'lookup',
      from: definedEntries({ trackId: color.trackId, filter: color.filter }),
      ops: [aggregate],
    },
  }
}

function valuesLookup(values: unknown) {
  const byPosition = Array.isArray(values)
    ? Object.fromEntries(
        values.flatMap((value, i) =>
          value === null ? [] : [[`${i + 1}`, value]],
        ),
      )
    : values
  return {
    column: 'value',
    step: { type: 'lookup', from: { values: byPosition }, fields: ['value'] },
  }
}

function liftFlat(input: unknown) {
  const flat = isRecord(input) ? input : {}
  const joined =
    flat.field === 'track'
      ? trackLookup(flat)
      : flat.field === 'values'
        ? valuesLookup(flat.values)
        : undefined
  const field =
    joined?.column ?? (flat.field === 'domain' ? 'alignmentDomain' : flat.field)
  const color = nonEmpty({
    field,
    scale: flatScale(flat),
    legend: typeof flat.title === 'string' ? { title: flat.title } : undefined,
  })
  return {
    encoding: color ? { color } : {},
    transform: joined ? [joined.step] : [],
  }
}

/**
 * A view's color in the channel grammar, from the settings it is given: their
 * own `encoding` and `transform`, else a 1.36 flat `color` object or an older
 * `colorScheme` name lifted to them. A flat color object given alone, as
 * `setColor` takes one, lifts too. The one place an older spelling is read;
 * what it returns is checked as any setting is.
 */
export function liftColor(input: unknown): {
  encoding?: unknown
  transform?: unknown
} {
  const settings =
    isRecord(input) && SETTING_KEYS.some(key => Object.hasOwn(input, key))
      ? input
      : { color: input }
  const { color, colorScheme, encoding, transform } = settings
  return encoding !== undefined || transform !== undefined
    ? { encoding, transform }
    : color !== undefined
      ? liftFlat(color)
      : typeof colorScheme === 'string'
        ? liftFlat({ field: COLOR_SCHEME_FIELDS[colorScheme] })
        : {}
}

/**
 * A saved view's color, lifted and checked, or none where it is refused:
 * a session that saved a color this release cannot paint still opens.
 */
export function storedColorSetting(snapshot: unknown) {
  const lifted = liftColor(snapshot)
  return settingRefusals(lifted).length > 0
    ? DEFAULT_COLOR_SETTING
    : checkedColorSetting(lifted)
}
