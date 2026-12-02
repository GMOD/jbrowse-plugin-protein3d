import {
  QualityAssessment,
  QualityAssessmentProvider,
} from 'molstar/lib/extensions/model-archive/quality-assessment/prop'
import { OrderedSet } from 'molstar/lib/mol-data/int'
import { SecondaryStructureProvider } from 'molstar/lib/mol-model-props/computed/secondary-structure'
import { StructureElement, Unit } from 'molstar/lib/mol-model/structure'
import { SyncRuntimeContext } from 'molstar/lib/mol-task/execution/synchronous'
import { AssetManager } from 'molstar/lib/mol-util/assets'

import { OFF_FIELD, fieldReader } from './color/proteinColorTheme'
import { passesPredicate } from './featureFields'
import { isPlacedField } from './residueFilter'

import type { FieldPredicate } from './fieldPredicates'
import type { PlacedValues } from './variantEffects'
import type { Structure } from 'molstar/lib/mol-model/structure'

/**
 * What a structure's residue table reads beside the structure itself: the
 * mapped entity, whether its B-factors are model confidence, and the values
 * each placed field (exon, a lookup column) puts on the mapped entity.
 */
export interface ResidueTable {
  entityId: string
  confidence: boolean
  placed: Readonly<Record<string, PlacedValues<number | string> | undefined>>
}

// the computed properties the color theme attaches for itself, which a
// filter reads before any representation is colored by them
async function attachReadFields(
  structure: Structure,
  fields: readonly string[],
) {
  const context = {
    runtime: SyncRuntimeContext,
    assetManager: new AssetManager(),
  }
  if (fields.includes('secondaryStructure')) {
    await SecondaryStructureProvider.attach(
      context,
      structure,
      undefined,
      false,
    )
  }
  if (fields.includes('plddt')) {
    for (const model of structure.models.filter(m =>
      QualityAssessment.isApplicable(m, 'pLDDT'),
    )) {
      await QualityAssessmentProvider.attach(context, model, undefined, false)
    }
  }
}

/**
 * Mol*'s residue index (MolScript's `residueKey`) of every residue of
 * `structure` that every predicate passes, each field read as the color
 * reads it. A residue its field says nothing about, such as another chain
 * under a lookup column or a ligand under hydrophobicity, passes no
 * predicate; one it gives no value passes only `valid: false`. A placed field
 * that placed no value at all passes no residue, `valid: false` included: the
 * filter fails closed. An assembly's copies of a chain share its residues.
 */
export async function residuesPassing(
  structure: Structure,
  predicates: readonly FieldPredicate[],
  table: ResidueTable,
) {
  await attachReadFields(
    structure,
    predicates.map(p => p.field),
  )
  const tests = predicates.map(predicate => ({
    predicate,
    read: fieldReader(predicate.field, structure, {
      entityId: table.entityId,
      confident: () => table.confidence,
      placed: () => table.placed[predicate.field],
      levels: [],
      mark: 'backbone',
    }),
  }))
  const unplaced = predicates.some(
    p => isPlacedField(p.field) && !table.placed[p.field]?.byLabelSeqId.size,
  )
  const passing = new Set<number>()
  const read = new Set<number>()
  const l = StructureElement.Location.create(structure)
  for (const unit of unplaced ? [] : structure.units) {
    if (Unit.isAtomic(unit) && !read.has(unit.invariantId)) {
      read.add(unit.invariantId)
      l.unit = unit
      let previous: number | undefined
      OrderedSet.forEach(unit.elements, element => {
        const residue = unit.residueIndex[element]
        if (residue !== undefined && residue !== previous) {
          previous = residue
          l.element = element
          if (
            tests.every(({ predicate, read: valueAt }) => {
              const value = valueAt(l)
              return value !== OFF_FIELD && passesPredicate(value, predicate)
            })
          ) {
            passing.add(residue)
          }
        }
      })
    }
  }
  return passing
}
