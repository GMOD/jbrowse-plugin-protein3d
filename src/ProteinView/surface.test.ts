// @vitest-environment jsdom
import { StateTransforms } from 'molstar/lib/mol-plugin-state/transforms'
import { StateSelection } from 'molstar/lib/mol-state'
import { expect, test } from 'vitest'

import { loadCaOnly, loadPocket } from '../test_data/molstarPlugin'
import { residuesOf } from '../test_data/molstarStructure'
import { SURFACE_TAG } from './structureCells'
import { syncSurfaces } from './surface'
import { withTemporaryMolstarPlugin } from './withTemporaryMolstarPlugin'

import type { PluginContext } from 'molstar/lib/mol-plugin/context'

function surfaces(plugin: PluginContext) {
  return plugin.state.data.select(
    StateSelection.Generators.root
      .subtree()
      .withTag(SURFACE_TAG)
      .withTransformer(
        StateTransforms.Representation.StructureRepresentation3D,
      ),
  )
}

/** The residues the surfaces cover, `auth_asym_id:auth_seq_id` */
function covered(plugin: PluginContext) {
  return residuesOf(surfaces(plugin).map(c => c.obj?.data.sourceData))
}

const helix = (asym: string, length: number) => ({
  asym,
  entity: '1',
  residues: Array<string>(length).fill('ALA'),
})

test('a surface covers the drawn chains, redraws at a new opacity and goes when unset', async () => {
  await withTemporaryMolstarPlugin(async plugin => {
    const { structures } = await loadCaOnly(
      plugin,
      [helix('A', 12), helix('B', 12)],
      { drawChains: ['B'] },
    )
    await syncSurfaces({ plugin, structures, surface: {} })
    expect(covered(plugin)).toEqual(
      Array.from({ length: 12 }, (_, i) => `B:${i + 1}`),
    )
    const [first] = surfaces(plugin)
    await syncSurfaces({ plugin, structures, surface: {} })
    expect(surfaces(plugin)).toEqual([first])
    await syncSurfaces({
      plugin,
      structures,
      surface: { encoding: { opacity: { value: 1 } } },
    })
    expect(
      surfaces(plugin).map(c => c.transform.params?.type.params.alpha),
    ).toEqual([1])
    await syncSurfaces({ plugin, structures, surface: undefined })
    expect(surfaces(plugin)).toEqual([])
  })
})

// Mol*'s preset draws either as one component of everything
test('a peptide and a chain full of gaps have a surface, without their ligands', async () => {
  await withTemporaryMolstarPlugin(async plugin => {
    const { structures } = await loadCaOnly(plugin, [helix('A', 3)])
    await syncSurfaces({ plugin, structures, surface: {} })
    expect(covered(plugin)).toEqual(['A:1', 'A:2', 'A:3'])
    await syncSurfaces({ plugin, structures, surface: undefined })
    expect(
      plugin.state.data.select(
        StateSelection.Generators.root.subtree().withTag(SURFACE_TAG),
      ),
    ).toEqual([])
  })
  await withTemporaryMolstarPlugin(async plugin => {
    const { structures } = await loadPocket(plugin)
    await syncSurfaces({ plugin, structures, surface: {} })
    const residues = covered(plugin)
    expect(residues).toContain('A:9')
    expect(residues).not.toContain('A:303')
  })
})
