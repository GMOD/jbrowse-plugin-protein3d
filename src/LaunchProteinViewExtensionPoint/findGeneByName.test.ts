import { ConfigurationSchema } from '@jbrowse/core/configuration'
import { SimpleFeature } from '@jbrowse/core/util'
import { expect, test, vi } from 'vitest'

import {
  findGeneByName,
  geneUnderHits,
  noGeneFound,
  resolveGeneNameLaunch,
} from './findGeneByName'

import type { AbstractSessionModel, Region } from '@jbrowse/core/util'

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

const geneOn = async ({ refName }: { refName: string }) => [
  codingGene('TP53', refName),
]

/** The refName of the gene found */
async function foundOn(
  hits: ReturnType<typeof hit>[],
  args: Partial<Parameters<typeof geneUnderHits>[0]> = {},
) {
  const found = await geneUnderHits({
    name: 'TP53',
    hits,
    assembly,
    trackIds: [],
    featuresIn: geneOn,
    ...args,
  })
  return found?.feature.get('refName')
}

const ALT = 'chr17_KI270729v1_random:1-100'
const PRIMARY = 'chr17:7668421-7687550'

test('a hit on a refName the assembly does not know is passed over', async () => {
  expect(
    await foundOn([hit('chrUn_JTFH01000001v1_decoy:1-100'), hit(PRIMARY)]),
  ).toBe('chr17')
})

test("a gene on the genome view's refName wins over an earlier hit", async () => {
  expect(
    await foundOn([hit(ALT), hit(PRIMARY)], {
      preferredLoc: 'chr17:7,668,421-7,687,550',
    }),
  ).toBe('chr17')
})

test('with no preferred refName the first gene of that name ends the search', async () => {
  const featuresIn = vi.fn(geneOn)
  expect(
    await foundOn([hit(ALT), hit(PRIMARY)], {
      trackIds: ['more-genes'],
      featuresIn,
    }),
  ).toBe('chr17_KI270729v1_random')
  expect(featuresIn).toHaveBeenCalledTimes(1)
})

test('once a gene of that name is found, only hits on the preferred refName are fetched, and a failing one is passed over', async () => {
  const featuresIn = vi.fn((region: { refName: string }) =>
    region.refName === 'chr17'
      ? Promise.reject(new Error('adapter failed'))
      : geneOn(region),
  )
  expect(
    await foundOn(
      [hit(ALT), hit('chr17_KI270730v1_random:1-100'), hit(PRIMARY)],
      { preferredLoc: 'chr17:7,668,421-7,687,550', featuresIn },
    ),
  ).toBe('chr17_KI270729v1_random')
  expect(featuresIn.mock.calls.map(([region]) => region.refName)).toEqual([
    'chr17_KI270729v1_random',
    'chr17',
  ])
})

test('a failing fetch before any gene is found fails the lookup', async () => {
  await expect(
    foundOn([hit(PRIMARY)], {
      featuresIn: () => Promise.reject(new Error('adapter failed')),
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

const SEQUENCE = ConfigurationSchema('Assembly', {
  sequence: ConfigurationSchema('Sequence', {
    adapter: { type: 'frozen', defaultValue: {} },
    metadata: { type: 'frozen', defaultValue: {} },
  }),
}).create()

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

/** A session whose index answers every search with every gene, in file order,
 * over a genome of `seq` */
function sessionOf(genes: SimpleFeature[], seq = '') {
  const track = ConfigurationSchema(
    'FeatureTrack',
    {
      trackId: { type: 'string', defaultValue: '' },
      adapter: { type: 'frozen', defaultValue: {} },
    },
    { explicitlyTyped: true },
  ).create({ trackId: 'genes', type: 'FeatureTrack' })
  return {
    textSearchManager: {
      search: async () =>
        genes.map(g => ({
          getLocation: () => `${g.get('refName')}:101-109`,
          getTrackId: () => 'genes',
        })),
    },
    assemblyManager: {
      waitForAssembly: async () => ({
        name: 'asm',
        configuration: SEQUENCE,
        getGeneticCodeId: () => undefined,
        isValidRefName: (r: string) => genes.some(g => g.get('refName') === r),
        getCanonicalRefName: (r: string) => r,
      }),
    },
    rpcManager: {
      call: async (
        id: string,
        _method: string,
        { regions }: { regions: Region[] },
      ) =>
        id === 'getSequence'
          ? regions.map(
              r =>
                new SimpleFeature({
                  ...r,
                  uniqueId: 'seq',
                  seq: seq.slice(r.start, r.end),
                }),
            )
          : genes.filter(g => g.get('refName') === regions[0]?.refName),
    },
    getTrackById: () => track,
  } as unknown as AbstractSessionModel
}

function finderOf(genes: SimpleFeature[]) {
  const session = sessionOf(genes)
  return async (gene: string, preferredLoc?: string) =>
    (
      await findGeneByName({ session, gene, assemblyName: 'asm', preferredLoc })
    ).feature.get('name')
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

test("a gene's own symbol wins over another's synonym, wherever each is", async () => {
  const find = finderOf([
    codingGene('TP53BP2', 'chr1', { gene_synonym: 'P53' }),
    codingGene('P53', 'chr2'),
  ])
  expect(await find('P53')).toBe('P53')
  expect(await find('p53')).toBe('P53')
  expect(await find('P53', 'chr1:1-200')).toBe('P53')
})

test("a symbol in the case written wins over the genome view's chromosome", async () => {
  const find = finderOf([codingGene('dl', 'chr2L'), codingGene('Dl', 'chr3R')])
  expect(await find('Dl', 'chr2L:1-200')).toBe('Dl')
  expect(await find('DL', 'chr3R:1-200')).toBe('Dl')
})

test('a synonym of several genes opens none, and names them', async () => {
  const kmt2d = codingGene('KMT2D', 'chr12', { gene_synonym: ['ALR', 'MLL2'] })
  const kmt2b = codingGene('KMT2B', 'chr19', { gene_synonym: ['MLL2'] })
  await expect(finderOf([kmt2d, kmt2b])('MLL2', 'chr12:1-200')).rejects.toThrow(
    '"MLL2" is a synonym of KMT2D and KMT2B; name one of them',
  )
  // one gene on its chromosome and an alt contig is one gene
  const alt = codingGene('KMT2D', 'chr12_alt', { gene_synonym: ['MLL2'] })
  expect(await finderOf([alt, kmt2d])('MLL2', 'chr12:1-200')).toBe('KMT2D')
})

// HLA-H is a pseudogene's symbol and a synonym of HFE
test('a synonym that is the symbol of a gene with no protein opens no other gene', async () => {
  const pseudogene = new SimpleFeature({
    uniqueId: 'HLA-H',
    refName: 'chr6_alt',
    start: 100,
    end: 109,
    type: 'pseudogene',
    name: 'HLA-H',
  })
  await expect(
    finderOf([
      codingGene('HFE', 'chr6', { gene_synonym: ['HLA-H'] }),
      pseudogene,
    ])('HLA-H'),
  ).rejects.toThrow(
    '"HLA-H" is a gene with no coding sequence, and a synonym of HFE; name HFE to open that',
  )
})

// the lookup by locus throws on one it cannot translate, and this opened another
test('a named isoform that does not translate fails the launch rather than open another', async () => {
  const row = { refName: 'chr1', start: 0, strand: 1 }
  const isoform = (name: string, end: number) => ({
    ...row,
    end,
    uniqueId: name,
    type: 'mRNA',
    name,
    subfeatures: [{ ...row, end, uniqueId: `${name}-cds`, type: 'CDS' }],
  })
  const session = sessionOf(
    [
      new SimpleFeature({
        ...row,
        end: 200,
        uniqueId: 'g',
        type: 'gene',
        name: 'G',
        subfeatures: [isoform('whole', 9), isoform('stub', 0)],
      }),
    ],
    'ATGAAATAA'.padEnd(200, 'A'),
  )
  const launch = (transcriptId: string) =>
    resolveGeneNameLaunch({
      session,
      gene: 'G',
      transcriptId,
      findStructure: false,
      assemblyName: 'asm',
    })
  expect((await launch('whole')).userProvidedTranscriptSequence).toBe('MK*')
  await expect(launch('stub')).rejects.toThrow(
    'could not translate a protein sequence for "stub"',
  )
})
