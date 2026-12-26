import { ConfigurationSchema } from '@jbrowse/core/configuration'
import { SimpleFeature } from '@jbrowse/core/util'
import { expect, test, vi } from 'vitest'

import { findTranscript, resolveShortLaunch } from './resolveShortLaunch'

import type { AbstractSessionModel } from '@jbrowse/core/util'

vi.mock('../LaunchProteinView/utils/translateTranscripts', () => ({
  fetchProteinSeq: () => Promise.resolve('MEEPQSDPSV'),
}))

// Ensembl's GFF3 spelling, as the adapter hands it over: the ID carries a type
// prefix and `transcript_id` does not
const ensemblGene = new SimpleFeature({
  uniqueId: 'g1',
  refName: '17',
  start: 100,
  end: 200,
  strand: -1,
  type: 'gene',
  id: 'gene:ENSG00000141510',
  subfeatures: [
    {
      uniqueId: 't1',
      refName: '17',
      start: 100,
      end: 200,
      strand: -1,
      type: 'mRNA',
      id: 'transcript:ENST00000269305',
      name: 'TP53-201',
      transcript_id: 'ENST00000269305',
      subfeatures: [
        {
          uniqueId: 'c1',
          refName: '17',
          start: 120,
          end: 180,
          strand: -1,
          type: 'CDS',
          phase: 0,
        },
      ],
    },
  ],
})

function fakeSession(
  tracks: Record<string, { type: string; uri: string }>,
  featuresByUri: Record<string, SimpleFeature[]>,
) {
  const call = vi.fn(
    (
      _sessionId: string,
      _method: string,
      args: { adapterConfig: { uri: string } },
    ) => Promise.resolve(featuresByUri[args.adapterConfig.uri] ?? []),
  )
  const session = {
    assemblyManager: {
      waitForAssembly: () =>
        Promise.resolve({
          name: 'hg38',
          isValidRefName: (refName: string) => refName === '17',
          getCanonicalRefName: (refName: string) => refName,
        }),
    },
    rpcManager: { call },
    getTrackById: (trackId: string) => {
      const track = tracks[trackId]
      return track
        ? ConfigurationSchema(
            track.type,
            {
              trackId: { type: 'string', defaultValue: '' },
              adapter: { type: 'frozen', defaultValue: {} },
            },
            { explicitlyTyped: true },
          ).create({ trackId, type: track.type, adapter: { uri: track.uri } })
        : undefined
    },
  }
  return { session: session as unknown as AbstractSessionModel, call }
}

const connectedView = (tracks: string[]) => ({
  assembly: 'hg38',
  loc: '17:1-1000',
  tracks,
})

test('finds an Ensembl transcript by its transcript_id, version or not', async () => {
  const { session } = fakeSession(
    { ensembl: { type: 'FeatureTrack', uri: 'ensembl.gff3' } },
    { 'ensembl.gff3': [ensemblGene] },
  )
  for (const transcriptId of ['ENST00000269305', 'ENST00000269305.9']) {
    const resolved = await resolveShortLaunch({
      session,
      transcriptId,
      connectedView: connectedView(['ensembl']),
    })
    expect(resolved.feature.transcript_id).toBe('ENST00000269305')
  }
})

test('asks only the feature tracks, and stops at the first that has it', async () => {
  const { session, call } = fakeSession(
    {
      clinvar: { type: 'VariantTrack', uri: 'clinvar.vcf.gz' },
      ensembl: { type: 'FeatureTrack', uri: 'ensembl.gff3' },
      gencode: { type: 'FeatureTrack', uri: 'gencode.gff3' },
    },
    { 'ensembl.gff3': [ensemblGene], 'gencode.gff3': [ensemblGene] },
  )
  await resolveShortLaunch({
    session,
    transcriptId: 'TP53-201',
    connectedView: connectedView(['clinvar', 'ensembl', 'gencode']),
  })
  expect(call.mock.calls.map(([, , args]) => args.adapterConfig.uri)).toEqual([
    'ensembl.gff3',
  ])
})

test('says which tracks it searched when none has the transcript', async () => {
  const { session } = fakeSession(
    { ensembl: { type: 'FeatureTrack', uri: 'ensembl.gff3' } },
    { 'ensembl.gff3': [ensemblGene] },
  )
  await expect(
    resolveShortLaunch({
      session,
      transcriptId: 'NM_000546.6',
      connectedView: connectedView(['ensembl']),
    }),
  ).rejects.toThrow(/"NM_000546.6" not found .*\[ensembl\]/)
})

test('a transcriptId without a connectedView says what the lookup needs, whatever the structure', async () => {
  const { session } = fakeSession({}, {})
  const failure = resolveShortLaunch({ session, transcriptId: 'NM_000546.6' })
  await expect(failure).rejects.toThrow(
    /`connectedView: \{ assembly, loc, tracks \}`.*`connectedViewId` alone/,
  )
  await expect(failure).rejects.not.toThrow(/uniprotId/)
})

test('a transcriptId on no named assembly says how to name one', async () => {
  const { session } = fakeSession({}, {})
  await expect(
    resolveShortLaunch({
      session,
      transcriptId: 'NM_000546.6',
      connectedView: { loc: '17:1-1000', tracks: ['ensembl'] },
    }),
  ).rejects.toThrow(/`connectedView.assembly` or a `connectedViewId`/)
})

// a bacterial gene has no transcript record, only its protein's accession
test("finds a bacterial gene's protein by accession, version or not", async () => {
  const row = {
    refName: '17',
    start: 100,
    end: 220,
    strand: 1,
    phase: 0,
  }
  const gene = new SimpleFeature({
    ...row,
    uniqueId: 'gene-b2699',
    type: 'gene',
    name: 'recA',
    subfeatures: [
      { ...row, uniqueId: 'cds', type: 'CDS', protein_id: 'NP_417179.1' },
    ],
  })
  expect(findTranscript([gene], 'NP_417179')).toBe(gene)
  expect(findTranscript([gene], 'NP_417179.1')).toBe(gene)
  expect(findTranscript([gene], 'NP_417180')).toBeUndefined()
})

// TAIR writes a gene's isoforms as versions of its id, and the first of them
// answered for every other
test('a transcript named with its version is that one, not the first of its id', () => {
  const isoform = (name: string) =>
    new SimpleFeature({
      uniqueId: name,
      refName: 'Chr1',
      start: 0,
      end: 9,
      type: 'mRNA',
      name,
    })
  const isoforms = ['AT1G01020.1', 'AT1G01020.2'].map(isoform)
  const named = (id: string) => findTranscript(isoforms, id)?.get('name')
  expect(named('AT1G01020.2')).toBe('AT1G01020.2')
  expect(named('AT1G01020')).toBe('AT1G01020.1')
  // an accession whose annotation has moved on a version still opens
  expect(findTranscript([isoform('NM_000546.6')], 'NM_000546.5')).toBeDefined()
})

// ORF1ab's nsp12, whose accession is on the cleavage product alone
test("a cleavage product's accession names the polyprotein that holds it", () => {
  const row = { refName: 'NC_045512.2', start: 0, end: 90, strand: 1 }
  const orf1ab = new SimpleFeature({
    ...row,
    uniqueId: 'orf1ab',
    type: 'CDS',
    protein_id: 'YP_009724389.1',
    subfeatures: [
      { ...row, uniqueId: 'a', type: 'CDS', protein_id: 'YP_009724389.1' },
      {
        ...row,
        uniqueId: 'nsp12',
        type: 'mature_protein_region_of_CDS',
        protein_id: 'YP_009725307.1',
      },
    ],
  })
  expect(findTranscript([orf1ab], 'YP_009725307.1')).toBe(orf1ab)
  expect(findTranscript([orf1ab], 'YP_009725307')).toBe(orf1ab)
})

test('only a number after the last dot is a version', () => {
  const gene = new SimpleFeature({
    uniqueId: 'g',
    refName: 'Gm01',
    start: 0,
    end: 9,
    type: 'mRNA',
    name: 'Glyma.01G000200',
  })
  expect(findTranscript([gene], 'Glyma.01G000300')).toBeUndefined()
  expect(findTranscript([gene], 'Glyma.01G000200.1')).toBe(gene)
})
