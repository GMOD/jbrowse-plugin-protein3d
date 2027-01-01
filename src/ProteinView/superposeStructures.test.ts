// @vitest-environment jsdom
import { StateTransforms } from 'molstar/lib/mol-plugin-state/transforms'
import { PluginCommands } from 'molstar/lib/mol-plugin/commands'
import { StateSelection } from 'molstar/lib/mol-state'
import { expect, test, vi } from 'vitest'

import { loadCaOnly } from '../test_data/molstarPlugin'
import { PAX6_CANONICAL, PAX6_ISOFORM_B } from '../test_data/pax6'
import { superposeStructures } from './superposeStructures'
import { describeSuperposition } from './superpositionOutcome'
import { withTemporaryMolstarPlugin } from './withTemporaryMolstarPlugin'

import type { TestChain } from '../test_data/molstarStructure'
import type { SuperposeOn } from './superposeOn'
import type { LoadMapping } from './superposeStructures'
import type { Structure } from 'molstar/lib/mol-model/structure'
import type { PluginContext } from 'molstar/lib/mol-plugin/context'

const chain = {
  asym: 'A',
  entity: '1',
  residues: Array.from({ length: 30 }, () => 'ALA'),
}

function load(
  label: string,
  structures: readonly Structure[],
  mapping?: LoadMapping,
) {
  return { label, structures, mapping }
}

const residues = (n: number, comp = 'ALA') =>
  Array.from({ length: n }, () => comp)

// label_seq_id 1.. aligned to transcript positions from `start`, each
// spelled `code`; the chains of one test map to one transcript unless it gives
// them a `translation` each
function mapped(
  entityId: string,
  n: number,
  {
    start = 0,
    drawsChain,
    code = 'A',
    translation = 'A'.repeat(80),
  }: {
    start?: number
    drawsChain?: (chain: string) => boolean
    code?: string
    translation?: string
  } = {},
) {
  return {
    entityId,
    translation,
    residues: new Map(
      Array.from(
        { length: n },
        (_, i) => [i + 1, { transcript: start + i, code }] as const,
      ),
    ),
    drawsChain,
  }
}

async function superposeTwo(
  pivotChains: TestChain[],
  pivotMapping: LoadMapping | undefined,
  mobileChains: TestChain[],
  mobileMapping: LoadMapping | undefined,
  options?: { drawChains?: string[]; superposeOn?: SuperposeOn },
) {
  let result: Awaited<ReturnType<typeof superposeStructures>> = []
  let moved: ReturnType<typeof transforms> = []
  await withTemporaryMolstarPlugin(async plugin => {
    const pivot = await loadCaOnly(plugin, pivotChains)
    const mobile = await loadCaOnly(plugin, mobileChains, options)
    result = await superposeStructures(
      plugin,
      [
        load('pivot', pivot.structures, pivotMapping),
        load('mobile', mobile.structures, mobileMapping),
      ],
      options?.superposeOn,
    )
    moved = transforms(plugin)
  })
  return { outcome: result[1], pivotOutcome: result[0], moved }
}

// the superposition transforms in the state tree, as their matrices
function transforms(plugin: PluginContext) {
  return plugin.state.data
    .select(
      StateSelection.Generators.ofTransformer(
        StateTransforms.Model.TransformStructureConformation,
      ),
    )
    .map(cell => {
      const t = cell.transform.params?.transform
      return t?.name === 'matrix' ? Array.from(t.params.data) : undefined
    })
}

// Mol*'s own structure list holds an ensemble's models as separate structures,
// and superposing from it TM-aligned each of an NMR entry's twenty models on
// its own, onto its sibling.
test('an ensemble moves as one unit, by one transform', async () => {
  await withTemporaryMolstarPlugin(async plugin => {
    const pivot = await loadCaOnly(plugin, [chain])
    const ensemble = await loadCaOnly(plugin, [chain], { models: 4 })
    await superposeStructures(plugin, [
      load('pivot', pivot.structures),
      load('ensemble', ensemble.structures),
    ])
    const moved = transforms(plugin)
    expect(moved).toHaveLength(4)
    expect(new Set(moved.map(m => JSON.stringify(m))).size).toBe(1)
  })
})

// Superposition runs as soon as a second structure has loaded, which is when
// Mol*'s published hierarchy can lag; found through it, the newcomer was
// skipped and left where it loaded.
test('a structure the published hierarchy has not caught up with is moved', async () => {
  await withTemporaryMolstarPlugin(async plugin => {
    await plugin.dataTransaction(async () => {
      const pivot = await loadCaOnly(plugin, [chain])
      const other = await loadCaOnly(plugin, [chain])
      await superposeStructures(plugin, [
        load('pivot', pivot.structures),
        load('other', other.structures),
      ])
    })
    expect(transforms(plugin)).toHaveLength(1)
  })
})

// a view with a saved camera has nothing for the reset to frame, and it threw
// away the rotation a reader had made before adding a structure
test('a superposition frames what it placed, unless the view is framed already', async () => {
  await withTemporaryMolstarPlugin(async plugin => {
    const pivot = await loadCaOnly(plugin, [chain])
    const other = await loadCaOnly(plugin, [chain])
    const loads = [
      load('pivot', pivot.structures),
      load('other', other.structures),
    ]
    const resets = vi.fn()
    const subscription = PluginCommands.Camera.Reset.subscribe(plugin, resets)
    await superposeStructures(plugin, loads, undefined, () => true)
    expect(resets).not.toHaveBeenCalled()
    await superposeStructures(plugin, loads)
    expect(resets).toHaveBeenCalledTimes(1)
    subscription.unsubscribe()
  })
})

test('an ensemble as the pivot stays where it is', async () => {
  await withTemporaryMolstarPlugin(async plugin => {
    const ensemble = await loadCaOnly(plugin, [chain], { models: 4 })
    const single = await loadCaOnly(plugin, [chain])
    await superposeStructures(plugin, [
      load('ensemble', ensemble.structures),
      load('single', single.structures),
    ])
    expect(transforms(plugin)).toHaveLength(1)
  })
})

const gene: TestChain = { asym: 'A', entity: '1', residues: residues(40) }
const partner: TestChain = {
  asym: 'B',
  entity: '2',
  residues: residues(60, 'GLY'),
}

// TM-align flattens every chain it is given into one: a partner, another copy
// or a DNA strand steered the fit, and 7OW4's MHC heavy chain landed on NRAS.
// Two chains of one protein lie on the core of their transcript pairs.
test('a mapped structure aligns by its mapped chain alone', async () => {
  const { outcome, pivotOutcome } = await superposeTwo(
    [gene, partner],
    mapped('1', 40),
    [
      { ...partner, asym: 'A' },
      { ...gene, asym: 'B' },
    ],
    mapped('1', 40),
  )
  expect(pivotOutcome).toBeUndefined()
  expect(outcome).toMatchObject({
    method: 'residue-core',
    structure: { label: 'mobile', chain: 'B' },
    pivot: { label: 'pivot', chain: 'A' },
    pairs: { count: 40, core: { count: 40 } },
  })
  expect(outcome?.method === 'residue-core' && outcome.pairs.rmsd).toBeLessThan(
    0.1,
  )
})

test('of several copies the first drawn one is aligned', async () => {
  const dimer = [gene, { ...gene, asym: 'B' }]
  const first = await superposeTwo(
    [gene],
    mapped('1', 40),
    dimer,
    mapped('1', 40),
  )
  expect(first.outcome?.structure.chain).toBe('A')
  const drawn = await superposeTwo(
    [gene],
    mapped('1', 40),
    dimer,
    mapped('1', 40, { drawsChain: chain => chain === 'B' }),
    { drawChains: ['B'] },
  )
  expect(drawn.outcome?.structure.chain).toBe('B')
})

test('a structure with no mapping aligns whole, as before', async () => {
  const { outcome } = await superposeTwo(
    [gene, partner],
    mapped('1', 40),
    [gene, partner],
    undefined,
  )
  expect(outcome).toMatchObject({
    method: 'tm-align',
    structure: { label: 'mobile', chain: undefined },
    pairs: undefined,
  })
})

// a 10-residue peptide gives TM-align no fold to find
test('a short mapped chain is fit on its residue pairs', async () => {
  const { outcome, moved } = await superposeTwo(
    [gene],
    mapped('1', 40),
    [{ ...gene, residues: residues(10) }, partner],
    mapped('1', 10, { start: 4 }),
  )
  expect(outcome).toMatchObject({
    method: 'residue-pairs',
    reason: { kind: 'short', residues: 10, of: { chain: 'A' } },
    pairs: { count: 10, identity: 1 },
  })
  expect(
    outcome?.method === 'residue-pairs' && outcome.pairs.rmsd,
  ).toBeLessThan(0.1)
  expect(moved).toHaveLength(1)
})

// too few pairs for a core fit, and TM-align finds no fold the two share
test('a chain with no shared fold is fit on its residue pairs', async () => {
  const { outcome } = await superposeTwo(
    [gene],
    mapped('1', 40),
    [{ ...gene, extended: true }],
    mapped('1', 20),
  )
  expect(outcome).toMatchObject({
    method: 'residue-pairs',
    reason: { kind: 'dissimilar' },
    pairs: { count: 20 },
  })
})

// A structure sharing no residue with the first is placed through the one it
// shares most with: 1YCR's p53 peptide beside 1TUP's DNA-binding domain lies
// on the full-length model loaded after it. Each test chain is a helix from
// the origin, its entry's second chain 20 Å along x: `whole` moves 20 Å back
// onto `first`, and `second`, transcript positions 40-79, lies on `whole`'s
// and goes with it, 60 Å up the helix and not 20 Å along x.
test('a structure sharing nothing with the first lies on one it shares with', async () => {
  let result: Awaited<ReturnType<typeof superposeStructures>> = []
  let moved: ReturnType<typeof transforms> = []
  await withTemporaryMolstarPlugin(async plugin => {
    const first = await loadCaOnly(plugin, [gene])
    const second = await loadCaOnly(plugin, [gene])
    const whole = await loadCaOnly(plugin, [
      { ...partner, asym: 'A' },
      { ...gene, asym: 'B', residues: residues(80) },
    ])
    result = await superposeStructures(plugin, [
      load('first', first.structures, mapped('1', 40)),
      load('second', second.structures, mapped('1', 40, { start: 40 })),
      load('whole', whole.structures, mapped('1', 80)),
    ])
    moved = transforms(plugin)
  })
  // rounded, and -0 read as 0
  const translations = moved.map(m =>
    m?.slice(12, 15).map(v => Math.round(Number(v)) || 0),
  )
  expect(translations).toEqual([
    [0, 0, 60],
    [-20, 0, 0],
  ])
  const [, second, whole] = result
  expect(whole).toMatchObject({
    method: 'residue-core',
    pivot: { label: 'first' },
    pairs: { count: 40 },
  })
  expect(second).toMatchObject({
    method: 'residue-core',
    pivot: { label: 'whole' },
    pairs: { count: 40, core: { count: 40 } },
  })
})

test('with too few residue pairs to fit, the structure stays put', async () => {
  const { outcome, moved } = await superposeTwo(
    [gene],
    mapped('1', 40),
    [{ ...gene, residues: residues(10) }],
    mapped('1', 3),
  )
  expect(outcome).toMatchObject({
    method: 'unmoved',
    reason: { kind: 'short' },
    pairs: { count: 3 },
  })
  expect(moved).toEqual([])
})

// 7OW4's NRAS peptide pairs 8 of 8 residues with the NRAS model and is fit on
// them; NRAS re-mapped to 9BTM's SHOC2 paired 48 chance residues at 27%, and
// a fit on those put a leucine-rich repeat on a GTPase at 10.9 Å
test('residue pairs too unalike to be the same protein do not move it', async () => {
  const { outcome, moved } = await superposeTwo(
    [gene],
    mapped('1', 40),
    [{ ...gene, extended: true, residues: residues(40, 'GLY') }],
    mapped('1', 40, { code: 'G' }),
  )
  expect(outcome).toMatchObject({
    method: 'unmoved',
    reason: { kind: 'dissimilar' },
    pairs: { count: 40, identity: 0 },
  })
  expect(outcome && describeSuperposition(outcome)).toMatch(
    /are 0% identical, under the 50% that says they are the same protein's/,
  )
  expect(moved).toEqual([])
})

// transcript positions 0-39 pair; superposeOn's 1-based residues 1-35 are
// positions 0-34, and residues 1-10 too few to fit on
test('superposeOn fits on its pairs, or with too few says so and fits as before', async () => {
  const on = await superposeTwo(
    [gene],
    mapped('1', 40),
    [gene],
    mapped('1', 40),
    {
      superposeOn: { transcriptResidues: { start: 1, end: 35 } },
    },
  )
  expect(on.outcome).toMatchObject({
    method: 'residue-core',
    pairs: { count: 40 },
    superposeOn: {
      transcriptResidues: { start: 1, end: 35 },
      use: 'fit',
      pairs: { count: 35, core: { count: 35 } },
    },
  })
  const few = await superposeTwo(
    [gene],
    mapped('1', 40),
    [gene],
    mapped('1', 40),
    {
      superposeOn: { transcriptResidues: { start: 1, end: 10 } },
    },
  )
  expect(few.outcome).toMatchObject({
    method: 'residue-core',
    pairs: { count: 40 },
    superposeOn: { use: 'unused', pairs: { count: 10, identity: 1 } },
  })
  expect(few.outcome && describeSuperposition(few.outcome)).toMatch(
    /superposeOn's transcript residues 1–10 hold only 10 residues .* under the 30 a fit is made from, so mobile chain A was placed as with no region\.$/,
  )
})

test('a structure no transcript maps ignores superposeOn', async () => {
  const { outcome } = await superposeTwo(
    [chain],
    undefined,
    [chain],
    undefined,
    {
      superposeOn: { transcriptResidues: { start: 1, end: 30 } },
    },
  )
  expect(outcome?.method).toBe('tm-align')
  expect(outcome?.superposeOn).toBeUndefined()
})

// a model of `seq` as AlphaFold DB has one, on a transcript of its own
function isoform({ seq, ca }: typeof PAX6_CANONICAL) {
  const chains: TestChain[] = [
    { asym: 'A', entity: '1', residues: residues(seq.length), ca },
  ]
  const mapping: LoadMapping = {
    entityId: '1',
    translation: seq,
    residues: new Map(
      Array.from(seq, (code, i) => [i + 1, { transcript: i, code }] as const),
    ),
  }
  return { chains, mapping }
}

// PAX6's isoform b holds 14 residues after canonical residue 47, so past it the
// two transcripts number one residue 14 apart. Paired by number they were 18%
// identical and fell to TM-align, 15 Å off
test('two isoforms, each on its own transcript, pair the residues they share', async () => {
  const b = isoform(PAX6_ISOFORM_B)
  const canonical = isoform(PAX6_CANONICAL)
  const { outcome } = await superposeTwo(
    b.chains,
    b.mapping,
    canonical.chains,
    canonical.mapping,
  )
  expect(outcome).toMatchObject({
    method: 'residue-core',
    transcriptsAligned: true,
    pairs: { count: 422, identity: 1 },
  })
  expect(outcome && describeSuperposition(outcome)).toMatch(
    /by the rigid core of the 422 residues paired by aligning their two transcripts: 15\d lie within 3 Å/,
  )
})

// the homeodomain is residues 210-269 of the canonical isoform and 224-283 of b
test.each([
  [PAX6_CANONICAL, PAX6_ISOFORM_B, { start: 210, end: 269 }],
  [PAX6_ISOFORM_B, PAX6_CANONICAL, { start: 224, end: 283 }],
])(
  "superposeOn counts along the first structure's transcript",
  async (first, second, transcriptResidues) => {
    const pivot = isoform(first)
    const mobile = isoform(second)
    const { outcome } = await superposeTwo(
      pivot.chains,
      pivot.mapping,
      mobile.chains,
      mobile.mapping,
      { superposeOn: { transcriptResidues } },
    )
    expect(outcome).toMatchObject({
      method: 'residue-core',
      superposeOn: {
        transcriptResidues,
        transcriptOf: 'pivot',
        use: 'fit',
        pairs: { count: 60, identity: 1 },
      },
    })
    const on = outcome?.superposeOn
    expect(on?.use === 'fit' && on.pairs.core.count).toBeGreaterThan(50)
  },
)

// numbered alike and sharing nothing, two genes' chains pair no residue, so a
// third lies on the one its own transcript is
test('residues of unrelated transcripts do not pair by number', async () => {
  const other = 'W'.repeat(80)
  let result: Awaited<ReturnType<typeof superposeStructures>> = []
  await withTemporaryMolstarPlugin(async plugin => {
    const loaded = [
      await loadCaOnly(plugin, [gene]),
      await loadCaOnly(plugin, [gene]),
      await loadCaOnly(plugin, [gene]),
    ]
    const mappings = [
      mapped('1', 40),
      mapped('1', 40, { translation: other, code: 'W' }),
      mapped('1', 40, { translation: other, code: 'W' }),
    ]
    result = await superposeStructures(
      plugin,
      loaded.map(({ structures }, i) =>
        load(`structure ${i + 1}`, structures, mappings[i]),
      ),
    )
  })
  expect(result[1]).toMatchObject({
    method: 'tm-align',
    pivot: { label: 'structure 1' },
    transcriptsAligned: true,
    pairs: undefined,
  })
  expect(result[2]).toMatchObject({
    method: 'residue-core',
    pivot: { label: 'structure 2' },
    pairs: { count: 40, identity: 1 },
  })
  expect(result[2]?.transcriptsAligned).toBeUndefined()
})
