import { domainMarkOf } from './alignmentDomains'
import { resolvedColor } from './color/resolve'
import { proteinColorThemeOf } from './color/themeNames'
import loadMolstar from './loadMolstar'
import { serialPerPlugin } from './serialPerPlugin'
import { structureRepresentations, structureRootCell } from './structureCells'

import type { FieldPresets } from '../vendor/jbrowse-color/colorScale'
import type { FieldValues, ResolvedColor } from './color/resolve'
import type { ColorSetting } from './color/setting'
import type { ResidueIdsByEntity } from './drawnResidueIds'
import type { PlacedValues } from './variantEffects'
import type { Structure } from 'molstar/lib/mol-model/structure'
import type { PluginContext } from 'molstar/lib/mol-plugin/context'

export interface ColoredStructure {
  molstarStructure: Structure
  entityId?: string
  /** the values the color's field places on the mapped entity */
  placedValues?: PlacedValues<number | string>
  /** the alignment sites, which an atom mark draws over the domains */
  placedSites?: PlacedValues
}

function placedValues(structures: readonly ColoredStructure[]) {
  return structures.flatMap(s => [
    ...(s.placedValues?.byLabelSeqId.values() ?? []),
  ])
}

async function fieldValues(
  field: string | undefined,
  structures: readonly ColoredStructure[],
  exons: readonly string[],
): Promise<FieldValues> {
  const values = placedValues(structures)
  const numbers = values.filter(v => typeof v === 'number')
  return field === 'chain' || field === 'residueName' || field === 'bFactor'
    ? (await loadMolstar()).structureFieldValues(
        field,
        structures.map(s => s.molstarStructure),
      )
    : field === 'exon'
      ? { observed: exons }
      : {
          numbers,
          observed: [...new Set(values.filter(v => typeof v === 'string'))],
        }
}

/**
 * The theme params a resolved color paints through on one structure: a
 * constant as a field with no value that paints `invalid`.
 */
export function proteinColorThemeParams(
  resolved: ResolvedColor,
  {
    revision,
    entityId = '',
    levels = [],
    representationType = '',
  }: {
    revision: number
    entityId?: string
    levels?: readonly string[]
    representationType?: string
  },
) {
  return {
    revision,
    entityId,
    levels,
    mark: domainMarkOf(representationType),
    ...(resolved.kind === 'field'
      ? { field: resolved.field, paint: resolved.paint }
      : {
          field: '',
          paint: {
            type: 'ordinal' as const,
            order: [],
            colors: {},
            names: {},
            invalid: resolved.color,
          },
        }),
  }
}

let revision = 0

/**
 * Recolor every representation of every structure in one Mol* state update,
 * through the one theme every field paints by, and answer what it painted.
 * The representations are found in the live state tree rather than through
 * `updateRepresentationsTheme`, whose components come from the hierarchy
 * snapshot (see structureRootCell). The non-ghost ones are what that call
 * reached: each component's, the focus representation's included. The
 * alignment sites' sticks keep their own params (see alignmentSites).
 *
 * The values a field places on residues reach the theme through the
 * registry it reads (see placedValueRegistry), registered for each structure
 * before the update.
 */
async function recolor({
  plugin,
  setting,
  presets,
  levels,
  exons = [],
  structures,
}: {
  plugin: PluginContext
  setting: ColorSetting
  presets: FieldPresets
  /** the alignment domains' accessions, which placed indices name */
  levels?: readonly string[]
  /** the transcript's exon numbers, dealt in order */
  exons?: readonly string[]
  structures: readonly ColoredStructure[]
}) {
  const molstar = await loadMolstar()
  const { createStructureColorThemeParams, registerPlacedValues } = molstar
  const field = setting.encoding.color?.field
  const resolved = resolvedColor(
    setting,
    presets,
    await fieldValues(field, structures, exons),
  )
  revision++
  const update = plugin.state.data.build()
  let recolored = 0
  for (const {
    molstarStructure,
    entityId,
    placedValues,
    placedSites,
  } of structures) {
    registerPlacedValues('color', molstarStructure, placedValues)
    if (field === 'alignmentDomain') {
      registerPlacedValues('alignment-sites', molstarStructure, placedSites)
    }
    const cell = structureRootCell(plugin, molstar, molstarStructure)
    const representations = cell
      ? structureRepresentations(plugin, molstar, cell)
      : []
    for (const representation of representations) {
      update.to(representation).update(prev => {
        prev.colorTheme = createStructureColorThemeParams(
          plugin,
          molstarStructure,
          prev.type.name,
          resolved ? proteinColorThemeOf(field ?? '') : undefined,
          resolved &&
            proteinColorThemeParams(resolved, {
              revision,
              entityId,
              levels,
              representationType: prev.type.name,
            }),
        )
      })
      recolored++
    }
  }
  if (recolored > 0) {
    await update.commit()
  }
  return resolved
}

export function applyColorTheme(args: Parameters<typeof recolor>[0]) {
  return serialPerPlugin(args.plugin, () => recolor(args))
}

function hasUnvaluedResidue({
  placedValues,
  drawn,
}: {
  placedValues?: PlacedValues<number | string>
  drawn: ResidueIdsByEntity
}) {
  return [...drawn].some(
    ([entityId, labelSeqIds]) =>
      placedValues?.entityId === entityId &&
      [...labelSeqIds].some(id => !placedValues.byLabelSeqId.has(id)),
  )
}

/**
 * Whether a shown structure draws a residue of the mapped entity the
 * field places no value on, so the key needs its no-value row.
 */
export function drawsUnvaluedResidue(
  structures: readonly Parameters<typeof hasUnvaluedResidue>[0][],
) {
  return structures.some(hasUnvaluedResidue)
}
