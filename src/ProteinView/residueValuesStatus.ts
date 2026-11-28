import { transcriptPos } from 'p2s_mapper'

import { placeValues } from './variantEffects'

import type { ResidueValue } from './color/setting'
import type { PlacedValues } from './variantEffects'
import type { CoordinateMapper } from 'p2s_mapper'

export interface ResidueValuesStatus {
  placed?: PlacedValues<ResidueValue>
  message?: string
}

/**
 * The values a session gives by residue, counted on the transcript's protein,
 * placed on the mapped entity through the structure's alignment to that
 * transcript. Waits, with no message, for the alignment.
 */
export function residueValuesStatus({
  values,
  entity,
  transcriptToStructure,
}: {
  values: ReadonlyMap<number, ResidueValue> | undefined
  entity: { entityId: string; seqIds: readonly number[] } | undefined
  transcriptToStructure: CoordinateMapper['transcriptToStructure'] | undefined
}): ResidueValuesStatus {
  if (!values) {
    return { message: 'No values to color the residues by' }
  }
  if (!entity || !transcriptToStructure) {
    return {}
  }
  const placed = placeValues(
    values,
    pos => transcriptToStructure(transcriptPos(pos)),
    entity,
  )
  return placed.byLabelSeqId.size > 0
    ? { placed }
    : { message: "None of the values fall on this structure's residues" }
}
