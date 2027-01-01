import { expect, test } from 'vitest'

import {
  describeSuperposition,
  dissimilarFold,
  pairsCorrespond,
  shortChain,
  superpositionChip,
} from './superpositionOutcome'

import type { SuperpositionOutcome } from './superpositionOutcome'

const pivot = { label: 'AF-P01111-F1', chain: 'A' }
const peptide = { label: '7OW4', chain: 'C' }

test('the shorter chain decides whether TM-align can place it', () => {
  expect(
    shortChain({ ...pivot, residues: 189 }, { ...peptide, residues: 8 }),
  ).toEqual({ kind: 'short', residues: 8, of: peptide })
  expect(
    shortChain({ ...pivot, residues: 189 }, { ...peptide, residues: 166 }),
  ).toBeUndefined()
})

test('a TM-score under one half is no shared fold', () => {
  expect(dissimilarFold(0.27)).toEqual({ kind: 'dissimilar', tmScore: 0.27 })
  expect(dissimilarFold(0.87)).toBeUndefined()
})

test('a fit on residue pairs says why and on how many', () => {
  const outcome = {
    method: 'residue-pairs',
    structure: peptide,
    pivot,
    reason: { kind: 'short', residues: 8, of: peptide },
    pairs: {
      count: 8,
      identity: 1,
      rmsd: 4.62,
      core: { count: 3, rmsd: 2.1 },
    },
  } as const
  expect(describeSuperposition(outcome)).toBe(
    '7OW4 chain C has 8 traced residues, too few for TM-align to place it, so 7OW4 chain C was superposed on AF-P01111-F1 chain A by the 8 residues aligned to the same transcript positions (RMSD 4.62 Å).',
  )
  expect(superpositionChip(outcome)).toBe('fit on 8 residues')
})

test('a TM-align placement reads its numbers and earns no chip', () => {
  const outcome = {
    method: 'tm-align',
    structure: { label: '9BTM', chain: 'A' },
    pivot,
    tmScore: 0.94,
    rmsd: 0.79,
    alignedLength: 168,
    pairs: {
      count: 168,
      identity: 0.99,
      rmsd: 0.8,
      core: { count: 166, rmsd: 0.7 },
    },
  } as const
  expect(describeSuperposition(outcome)).toBe(
    'Superposed 9BTM chain A on AF-P01111-F1 chain A by TM-align: TM-score 0.94, RMSD 0.79 Å over 168 aligned residues; 168 residues aligned to the same transcript positions sit 0.80 Å apart.',
  )
  expect(superpositionChip(outcome)).toBeUndefined()
})

// 1AKE closed on 4AKE open: the core is the CORE domain and some, and a
// reader should know the rest does not lie on it
const hinge = {
  method: 'residue-core',
  structure: { label: '1AKE', chain: 'A' },
  pivot: { label: '4AKE', chain: 'A' },
  pairs: {
    count: 214,
    identity: 1,
    rmsd: 8.04,
    core: { count: 129, rmsd: 1.41 },
  },
} satisfies SuperpositionOutcome

test('a core fit reads its core and the whole', () => {
  expect(describeSuperposition(hinge)).toBe(
    'Superposed 1AKE chain A on 4AKE chain A by the rigid core of the 214 residues aligned to the same transcript positions: 129 lie within 3 Å (RMSD 1.41 Å), all 214 at RMSD 8.04 Å.',
  )
})

test('a core fit earns a chip only when its core is under half the pairs', () => {
  expect(superpositionChip(hinge)).toBeUndefined()
  expect(
    superpositionChip({
      ...hinge,
      pairs: { ...hinge.pairs, core: { count: 36, rmsd: 1.99 }, count: 144 },
    }),
  ).toBe('fit on 36 of 144 residues')
})

test('an unmoved structure says whether its pairs were too few or too unalike', () => {
  const unmoved = (count: number, identity: number) =>
    describeSuperposition({
      method: 'unmoved',
      structure: { label: '9BTM', chain: 'B' },
      pivot,
      reason: { kind: 'dissimilar', tmScore: 0.29 },
      pairs: { count, identity },
    })
  expect(unmoved(48, 0.27)).toBe(
    "TM-align found no shared fold (TM-score 0.29, under 0.5), and the 48 residues aligned to the same transcript positions as AF-P01111-F1 chain A's are 27% identical, under the 50% that says they are the same protein's, so 9BTM chain B was left where its file places it.",
  )
  expect(unmoved(3, 1)).toMatch(/and only 3 residues align/)
  expect(pairsCorrespond({ count: 8, identity: 1 })).toBe(true)
  expect(pairsCorrespond({ count: 48, identity: 0.27 })).toBe(false)
})

const adk = { label: '4AKE', chain: 'A' }
const closed = { label: '1AKE', chain: 'A' }
const LID = { transcriptResidues: { start: 118, end: 160 } }

test('a fit on superposeOn names the region and the whole chain as placed', () => {
  const outcome = {
    method: 'residue-core',
    structure: closed,
    pivot: adk,
    pairs: {
      count: 214,
      identity: 1,
      rmsd: 17.55,
      core: { count: 46, rmsd: 0.81 },
    },
    superposeOn: {
      ...LID,
      use: 'fit',
      pairs: {
        count: 43,
        identity: 1,
        rmsd: 0.6,
        core: { count: 43, rmsd: 0.6 },
      },
    },
  } satisfies SuperpositionOutcome
  expect(describeSuperposition(outcome)).toBe(
    "Superposed 1AKE chain A on 4AKE chain A by the rigid core of the 43 residues aligned to the same transcript positions in superposeOn's transcript residues 118–160: 43 lie within 3 Å (RMSD 0.60 Å), all 43 at RMSD 0.60 Å; all 214 residues aligned to the same transcript positions sit at RMSD 17.55 Å, 46 within 3 Å.",
  )
  expect(superpositionChip(outcome)).toBe('fit on transcript residues 118–160')
})

test('a region too unlike to fit on says why after the placement made instead', () => {
  const outcome = {
    method: 'tm-align',
    structure: closed,
    pivot: adk,
    tmScore: 0.7,
    rmsd: 2,
    alignedLength: 200,
    superposeOn: {
      ...LID,
      use: 'unused',
      pairs: { count: 43, identity: 0.2 },
    },
  } satisfies SuperpositionOutcome
  expect(describeSuperposition(outcome)).toBe(
    "Superposed 1AKE chain A on 4AKE chain A by TM-align: TM-score 0.70, RMSD 2.00 Å over 200 aligned residues. superposeOn's transcript residues 118–160 hold 43 residues aligned to the same transcript positions as 4AKE chain A's, 20% identical, under the 50% that says they are the same protein's, so 1AKE chain A was placed as with no region.",
  )
  expect(superpositionChip(outcome)).toBeUndefined()
})

// mouse p53 on human p53, each mapped to its own species' transcript
const ortholog = {
  structure: { label: 'AF-P02340-F1', chain: 'A' },
  pivot: { label: 'AF-P04637-F1', chain: 'A' },
  transcriptsAligned: true,
} as const
const orthologPairs = {
  count: 387,
  identity: 0.79,
  rmsd: 13.9,
  core: { count: 235, rmsd: 0.41 },
}

test('residues of two transcripts read as paired by aligning them', () => {
  expect(
    describeSuperposition({
      ...ortholog,
      method: 'residue-core',
      pairs: orthologPairs,
    }),
  ).toBe(
    'Superposed AF-P02340-F1 chain A on AF-P04637-F1 chain A by the rigid core of the 387 residues paired by aligning their two transcripts: 235 lie within 3 Å (RMSD 0.41 Å), all 387 at RMSD 13.90 Å.',
  )
  const unmoved = (count: number, identity: number) =>
    describeSuperposition({
      ...ortholog,
      method: 'unmoved',
      reason: { kind: 'dissimilar', tmScore: 0.29 },
      pairs: { count, identity },
    })
  expect(unmoved(0, 0)).toMatch(
    /, and only 0 residues pair with AF-P04637-F1 chain A's when their two transcripts are aligned, so /,
  )
  expect(unmoved(90, 0.4)).toMatch(
    /, and the 90 residues paired with AF-P04637-F1 chain A's by aligning their two transcripts are 40% identical, /,
  )
})

test('a region names the structure whose transcript it counts along', () => {
  const region = {
    transcriptResidues: { start: 94, end: 292 },
    transcriptOf: 'AF-P04637-F1',
  }
  expect(
    describeSuperposition({
      ...ortholog,
      method: 'residue-core',
      pairs: orthologPairs,
      superposeOn: {
        ...region,
        use: 'fit',
        pairs: { ...orthologPairs, count: 199, rmsd: 0.5 },
      },
    }),
  ).toMatch(
    /by the rigid core of the 199 residues paired by aligning their two transcripts in superposeOn's transcript residues 94–292 of AF-P04637-F1's transcript: /,
  )
  expect(
    describeSuperposition({
      ...ortholog,
      method: 'residue-core',
      pairs: orthologPairs,
      superposeOn: {
        ...region,
        use: 'unused',
        pairs: { count: 12, identity: 0.8 },
      },
    }),
  ).toMatch(
    /superposeOn's transcript residues 94–292 of AF-P04637-F1's transcript hold only 12 residues paired with AF-P04637-F1 chain A's by aligning their two transcripts, under the 30 /,
  )
})
