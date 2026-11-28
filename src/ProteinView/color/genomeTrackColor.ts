import { aggregateColumn, colorColumn, lookupColumns } from './setting'

import type { ColorSetting, LookupAggregate, LookupOp } from './setting'

/**
 * The setting the genome-track dialog writes: a lookup of the track, its
 * reduction the color's field. It takes the place of the track lookup the
 * color read and leaves the view's other lookups, bar one that gives the
 * same column. The same track keeps the filter written on it and the score
 * field it read, unless the dialog asked for one, and on the same scale the
 * color's members, a threshold its colors and names only while the cuts make
 * as many intervals.
 */
export function trackColorSetting(
  setting: ColorSetting,
  {
    trackId,
    stat,
    scoreField,
    cuts,
  }: {
    trackId: string
    stat: LookupOp
    scoreField?: string
    cuts?: readonly number[]
  },
): ColorSetting {
  const column = colorColumn(setting)
  const sameTrack =
    column?.kind === 'track' && column.step.from.trackId === trackId
      ? column
      : undefined
  const written = sameTrack ? setting.encoding.color : undefined
  const sameScale =
    (written?.scale?.type === 'threshold') === (cuts !== undefined)
      ? written
      : undefined
  const field =
    scoreField ??
    (sameTrack && stat !== 'count' ? sameTrack.aggregate.field : undefined)
  const aggregate: LookupAggregate =
    stat === 'count' ? { op: stat } : { op: stat, field: field ?? 'score' }
  const sameBands =
    cuts !== undefined && sameScale?.scale?.range?.length === cuts.length + 1
  const filter = sameTrack?.step.from.filter
  const replaced = column?.kind === 'track' ? column.step : undefined
  const name = aggregateColumn(aggregate)
  return {
    encoding: {
      color: {
        ...sameScale,
        field: name,
        ...(cuts
          ? {
              scale: {
                ...sameScale?.scale,
                type: 'threshold',
                domain: cuts.map(String),
                range: sameBands ? sameScale.scale?.range : undefined,
                names: sameBands ? sameScale.scale?.names : undefined,
              },
            }
          : {}),
      },
    },
    transform: [
      ...setting.transform.filter(
        step =>
          step !== replaced &&
          !lookupColumns([step]).some(other => other.name === name),
      ),
      {
        type: 'lookup',
        from: filter ? { trackId, filter } : { trackId },
        ops: [aggregate],
      },
    ],
  }
}
