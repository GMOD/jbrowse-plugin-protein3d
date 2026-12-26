import { ConfigurationSchema } from '@jbrowse/core/configuration'
import { SimpleFeature } from '@jbrowse/core/util'
import { expect, test, vi } from 'vitest'

import { findGeneByName, geneUnderHits, noGeneFound } from './findGeneByName'

import type { AbstractSessionModel } from '@jbrowse/core/util'

const assembly = {
  isValidRefName: (refName: string) =>
    ['chr17', 'chr17_KI270729v1_random', 'chr17_KI270730v1_random'].includes(
      refName,
    ),
  getCanonicalRefName: (refName: string) => refName,
}

function hit(loc: string) {
  return { getLocation: () => loc, getTrackId: () => 'genes' }
}

function geneOn(region: { refName: string }) {
  return Promise.resolve(`TP53 on ${region.refName}`)
}

const ALT = 'chr17_KI270729v1_random:1-100'
const PRIMARY = 'chr17:7668421-7687550'

test('a hit on a refName the assembly does not know is passed over', async () => {
  const found = await geneUnderHits({
    hits: [hit('chrUn_JTFH01000001v1_decoy:1-100'), hit(PRIMARY)],
    assembly,
    trackIds: [],
    geneIn: geneOn,
  })
  expect(found).toEqual({ feature: 'TP53 on chr17', trackId: 'genes' })
})

test("a gene on the genome view's refName wins over an earlier hit", async () => {
  const hits = [hit(ALT), hit(PRIMARY)]
  expect(
    await geneUnderHits({
      hits,
      assembly,
      trackIds: [],
      preferredLoc: 'chr17:7,668,421-7,687,550',
      geneIn: geneOn,
    }),
  ).toEqual({ feature: 'TP53 on chr17', trackId: 'genes' })
})

test('with no preferred refName the first gene found ends the search', async () => {
  const geneIn = vi.fn(geneOn)
  expect(
    await geneUnderHits({
      hits: [hit(ALT), hit(PRIMARY)],
      assembly,
      trackIds: ['more-genes'],
      geneIn,
    }),
  ).toEqual({ feature: 'TP53 on chr17_KI270729v1_random', trackId: 'genes' })
  expect(geneIn).toHaveBeenCalledTimes(1)
})

test('once a gene is found, only hits on the preferred refName are fetched, and a failing one is passed over', async () => {
  const geneIn = vi.fn((region: { refName: string }) =>
    region.refName === 'chr17'
      ? Promise.reject(new Error('adapter failed'))
      : geneOn(region),
  )
  expect(
    await geneUnderHits({
      hits: [hit(ALT), hit('chr17_KI270730v1_random:1-100'), hit(PRIMARY)],
      assembly,
      trackIds: [],
      preferredLoc: 'chr17:7,668,421-7,687,550',
      geneIn,
    }),
  ).toEqual({ feature: 'TP53 on chr17_KI270729v1_random', trackId: 'genes' })
  expect(geneIn.mock.calls.map(([region]) => region.refName)).toEqual([
    'chr17_KI270729v1_random',
    'chr17',
  ])
})

test('a failing fetch before any gene is found fails the lookup', async () => {
  await expect(
    geneUnderHits({
      hits: [hit(PRIMARY)],
      assembly,
      trackIds: [],
      geneIn: () => Promise.reject(new Error('adapter failed')),
    }),
  ).rejects.toThrow('adapter failed')
})

test('no gene found says how many hits the assembly could not place', () => {
  const noAliases = {
    isValidRefName: (refName: string) => refName === '17',
    getCanonicalRefName: (refName: string) => refName,
  }
  expect(
    noGeneFound({
      gene: 'TP53',
      assemblyName: 'GRCh38',
      hits: [hit(PRIMARY), hit('17:7668421-7687550')],
      assembly: noAliases,
    }),
  ).toBe(
    'no coding gene named "TP53" in the tracks the GRCh38 search index names; 1 of the 2 search hits name a location GRCh38 cannot place, such as "chr17:7668421-7687550"; an index written with other reference names (chr17 for 17) needs refName aliases on the assembly',
  )
})

function codingGene(
  name: string,
  refName: string,
  names: Record<string, string | string[]> = {},
) {
  const row = { refName, start: 100, end: 109, strand: 1 }
  return new SimpleFeature({
    ...row,
    ...names,
    uniqueId: name,
    type: 'gene',
    name,
    subfeatures: [{ ...row, uniqueId: `${name}-cds`, type: 'CDS' }],
  })
}

/** Finds a gene on a session whose index answers every search with every
 * gene, in file order, labelled by its name as the hosted hubs' are */
function finderOf(genes: SimpleFeature[]) {
  const track = ConfigurationSchema(
    'FeatureTrack',
    {
      trackId: { type: 'string', defaultValue: '' },
      adapter: { type: 'frozen', defaultValue: {} },
    },
    { explicitlyTyped: true },
  ).create({ trackId: 'genes', type: 'FeatureTrack' })
  const session = {
    textSearchManager: {
      search: async () =>
        genes.map(g => ({
          getLabel: () => g.get('name'),
          getLocation: () => `${g.get('refName')}:101-109`,
          getTrackId: () => 'genes',
        })),
    },
    assemblyManager: {
      waitForAssembly: async () => ({
        isValidRefName: (r: string) => genes.some(g => g.get('refName') === r),
        getCanonicalRefName: (r: string) => r,
      }),
    },
    rpcManager: {
      call: async (
        _id: string,
        _method: string,
        { regions }: { regions: { refName: string }[] },
      ) => genes.filter(g => g.get('refName') === regions[0]?.refName),
    },
    getTrackById: () => track,
  } as unknown as AbstractSessionModel
  return async (gene: string) =>
    (await findGeneByName({ session, gene, assemblyName: 'asm' })).feature.get(
      'name',
    )
}

// Delta and dorsal: the index ignores case and answers with both
test("a fly's Dl is not its dl", async () => {
  const find = finderOf([codingGene('dl', 'chr2L'), codingGene('Dl', 'chr3R')])
  expect(await find('Dl')).toBe('Dl')
  expect(await find('dl')).toBe('dl')
  expect(await find('DL')).toBe('dl')
})

// the hubs index both beside Name, so the search found the gene and the launch
// said it was not there
test('a gene is found by its locus tag and its synonyms', async () => {
  const find = finderOf([
    codingGene('katG', 'NC_000962.3', { locus_tag: 'Rv1908c' }),
    codingGene('ERBB2', 'chr17', { gene_synonym: ['CD340', 'HER2'] }),
  ])
  expect(await find('Rv1908c')).toBe('katG')
  expect(await find('HER2')).toBe('ERBB2')
})

test("a gene's own symbol wins over another's synonym", async () => {
  const find = finderOf([
    codingGene('TP53BP2', 'chr1', { gene_synonym: 'p53' }),
    codingGene('P53', 'chr2'),
  ])
  expect(await find('p53')).toBe('P53')
})
