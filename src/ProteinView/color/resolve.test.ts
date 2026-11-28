import { PLDDTConfidenceColorThemeProvider } from 'molstar/lib/extensions/model-archive/quality-assessment/color/plddt'
import { MoleculeTypeColors } from 'molstar/lib/mol-theme/color/molecule-type'
import { ResidueNameColors } from 'molstar/lib/mol-theme/color/residue-name'
import { SecondaryStructureColors } from 'molstar/lib/mol-theme/color/secondary-structure'
import { Color } from 'molstar/lib/mol-util/color'

import { cssPainterOf } from './paint'
import {
  MOLSTAR_MOLECULE_TYPE_COLORS,
  MOLSTAR_RESIDUE_NAME_COLORS,
  MOLSTAR_SECONDARY_STRUCTURE_COLORS,
  PLDDT_COLORS,
} from './presets'
import { colorKeyOf, resolvedColor, viewPresets } from './resolve'
import { checkedColorSetting } from './setting'

import type { ColorSetting } from './setting'

function hexOfMolstar(color: Color) {
  return Color.toHexStyle(color)
}

function hexTable(map: Record<string, Color>) {
  return Object.fromEntries(
    Object.entries(map).map(([name, color]) => [name, hexOfMolstar(color)]),
  )
}

describe("the presets hold Mol*'s tables", () => {
  it('- residue names', () => {
    expect(MOLSTAR_RESIDUE_NAME_COLORS).toEqual(hexTable(ResidueNameColors))
  })

  it('- secondary structure, less the beta turn Mol* never assigns', () => {
    const { betaTurn: _, ...assigned } = hexTable(SecondaryStructureColors)
    expect(MOLSTAR_SECONDARY_STRUCTURE_COLORS).toEqual(assigned)
  })

  it('- molecule types', () => {
    expect(MOLSTAR_MOLECULE_TYPE_COLORS).toEqual(hexTable(MoleculeTypeColors))
  })

  it("- pLDDT bands, Mol*'s legend past its no-score row", () => {
    const theme = PLDDTConfidenceColorThemeProvider.factory(
      {},
      PLDDTConfidenceColorThemeProvider.defaultValues,
    )
    const legend = theme.legend
    expect(
      legend?.kind === 'table-legend'
        ? legend.table.slice(1).map(([, color]) => hexOfMolstar(color))
        : [],
    ).toEqual(PLDDT_COLORS)
  })
})

function setting(color: object, transform: ColorSetting['transform'] = []) {
  return checkedColorSetting({ encoding: { color }, transform })
}

function resolved(s: ColorSetting, values = {}) {
  const r = resolvedColor(s, viewPresets(s), values)
  return r?.kind === 'field' ? r : undefined
}

describe('resolvedColor', () => {
  it("- paints a pLDDT on a cut in the interval above, as the host's threshold does", () => {
    const r = resolved(setting({ field: 'plddt' }))!
    const paint = cssPainterOf(r.paint)
    expect([49.9, 50, 70, 90].map(paint)).toEqual(PLDDT_COLORS)
  })

  it('- fills preset names only while the cuts are the preset’s', () => {
    const r = resolved(setting({ field: 'plddt', scale: { domain: ['70'] } }))!
    expect(colorKeyOf(r)).toEqual({
      kind: 'table',
      title: 'AlphaFold per-residue confidence (pLDDT)',
      entries: [
        { label: '< 70', color: '#ff7d45' },
        { label: '≥ 70', color: '#ffdb13' },
      ],
    })
  })

  it('- takes a lookup column’s ends from its numbers, titled by what it reads', () => {
    const s = setting({ field: 'max_INFO_AF' }, [
      {
        type: 'lookup',
        from: {
          trackId: 'clinvar',
          filter: [{ field: 'FILTER', equal: 'PASS' }],
        },
        ops: [{ op: 'max', field: 'INFO.AF' }],
      },
    ])
    const r = resolvedColor(
      s,
      viewPresets(s, { trackName: () => 'ClinVar VCF' }),
      { numbers: [0.2, 0.01, 0.6] },
    )
    expect(r).toMatchObject({
      kind: 'field',
      title: 'ClinVar VCF (max INFO.AF per codon where FILTER = PASS)',
      paint: { type: 'linear', domainMin: 0.01, domainMax: 0.6 },
    })
  })

  it('- lets a lookup column named as a host preset keep its own', () => {
    const s = setting({ field: 'strand' }, [
      {
        type: 'lookup',
        from: { trackId: 't' },
        ops: [{ op: 'max', as: 'strand' }],
      },
    ])
    expect(resolved(s, { numbers: [1, 2] })?.paint.type).toBe('linear')
  })

  it('- deals chains first seen first, and keys one row per color', () => {
    const r = resolved(setting({ field: 'chain' }), { observed: ['B', 'A'] })!
    expect(colorKeyOf(r)).toEqual({
      kind: 'table',
      title: 'Chain',
      entries: [
        { label: 'B', color: '#4e79a7' },
        { label: 'A', color: '#f28e2c' },
      ],
    })
  })

  it("- paints moleculeType's unknown as its missing level, which invalid repaints", () => {
    const plain = cssPainterOf(
      resolved(setting({ field: 'moleculeType' }))!.paint,
    )
    const invalid = cssPainterOf(
      resolved(
        setting({ field: 'moleculeType', scale: { invalid: '#000000' } }),
      )!.paint,
    )
    expect([plain(undefined), plain('protein')]).toEqual(['#ffff99', '#beaed4'])
    expect([invalid(undefined), invalid('protein')]).toEqual([
      '#000000',
      '#beaed4',
    ])
  })

  it('- names a ramp’s ends, and adds the no-value row in invalid', () => {
    const r = resolved(
      setting({ field: 'hydrophobicity', scale: { invalid: '#ff00ff' } }),
    )!
    expect(colorKeyOf(r)).toMatchObject({
      kind: 'ramp',
      minLabel: 'Hydrophilic',
      maxLabel: 'Hydrophobic',
      noValue: { label: 'No value', color: '#ff00ff' },
    })
  })

  it('- paints a constant value, and nothing for an empty color', () => {
    expect(
      resolvedColor(setting({ value: 'tomato' }), viewPresets(setting({}))),
    ).toEqual({ kind: 'value', color: '#ff6347' })
    expect(resolvedColor(setting({}), viewPresets(setting({})))).toBeUndefined()
  })
})
