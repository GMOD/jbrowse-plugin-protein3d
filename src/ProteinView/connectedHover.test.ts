import { genomeToTranscriptSeqMapping } from 'g2p_mapper'
import { expect, test } from 'vitest'

import { literalNaming } from '../test_data/naming'
import { connectedHoverTranscriptPos } from './connectedHover'

// residues 0 and 1 of a minus-strand transcript on chr17
const mapping = {
  refName: 'chr17',
  g2p: { 105: 0, 104: 0, 103: 0, 102: 1, 101: 1, 100: 1 },
  p2gCodon: { 0: [105, 104, 103], 1: [102, 101, 100] },
}

function msa(connectedViewId: string, start?: number) {
  return {
    id: `msa-${connectedViewId}`,
    type: 'MsaView',
    connectedViewId,
    connectedHoverHighlights:
      start === undefined
        ? []
        : [{ assemblyName: 'hg38', refName: 'chr17', start, end: start + 3 }],
  }
}

const genomeHover = (coord: number, refName = 'chr17') => ({
  hoverPosition: { coord, refName },
})

test('a genome hover names the residue its base is in', () => {
  expect(
    connectedHoverTranscriptPos({
      naming: literalNaming,
      hovered: genomeHover(102),
      views: [],
      mapping,
      connectedViewId: 'lgv',
      genomeViewReady: true,
    }),
  ).toEqual({ transcriptPos: 1, source: 'genome' })
})

// The Pfam seed shape: the alignment column says nothing about the residue,
// the codon msaview maps it to does.
test('an alignment hover is read through the codon it maps to', () => {
  expect(
    connectedHoverTranscriptPos({
      naming: literalNaming,
      hovered: undefined,
      views: [msa('lgv', 103)],
      mapping,
      connectedViewId: 'lgv',
      genomeViewReady: true,
    }),
  ).toEqual({ transcriptPos: 0, source: 'msa' })
})

test('the genome hover wins while both are set', () => {
  expect(
    connectedHoverTranscriptPos({
      naming: literalNaming,
      hovered: genomeHover(101),
      views: [msa('lgv', 103)],
      mapping,
      connectedViewId: 'lgv',
      genomeViewReady: true,
    })?.source,
  ).toBe('genome')
})

test('an alignment on another genome view, or another chromosome, names nothing', () => {
  expect(
    connectedHoverTranscriptPos({
      naming: literalNaming,
      hovered: undefined,
      views: [msa('other-lgv', 103)],
      mapping,
      connectedViewId: 'lgv',
      genomeViewReady: true,
    }),
  ).toBeUndefined()
  expect(
    connectedHoverTranscriptPos({
      naming: literalNaming,
      hovered: genomeHover(102, 'chr1'),
      views: [],
      mapping,
      connectedViewId: 'lgv',
      genomeViewReady: true,
    }),
  ).toBeUndefined()
})

test('a structure with no connected genome view hears no alignment', () => {
  expect(
    connectedHoverTranscriptPos({
      naming: literalNaming,
      hovered: undefined,
      views: [msa('lgv', 103)],
      mapping,
      connectedViewId: undefined,
      genomeViewReady: false,
    }),
  ).toBeUndefined()
})

// A Pfam seed and an ortholog alignment can both hang off one genome view; the
// pointer is on at most one of them.
test('an alignment hover reaches the structure from any connected alignment', () => {
  expect(
    connectedHoverTranscriptPos({
      naming: literalNaming,
      hovered: undefined,
      views: [msa('lgv'), msa('lgv', 100)],
      mapping,
      connectedViewId: 'lgv',
      genomeViewReady: true,
    }),
  ).toEqual({ transcriptPos: 1, source: 'msa' })
})

test('an alignment codon spelled the annotation way still maps', () => {
  expect(
    connectedHoverTranscriptPos({
      hovered: undefined,
      views: [
        {
          ...msa('lgv', 103),
          connectedHoverHighlights: [
            { assemblyName: 'hg38', refName: '17', start: 103, end: 106 },
          ],
        },
      ],
      mapping,
      connectedViewId: 'lgv',
      genomeViewReady: true,
      naming: {
        canonicalRefName: r => r.replace(/^chr/, ''),
        isAssembly: () => true,
      },
    }),
  ).toEqual({ transcriptPos: 0, source: 'msa' })
})

// the ribosome reads base 105 twice, ending residue 1's codon and starting
// residue 2's, which on the minus strand is the lowest base of residue 1's
test('an alignment hover on a codon ending in a twice-read base names that codon', () => {
  const slipped = genomeToTranscriptSeqMapping({
    refName: 'chr17',
    start: 100,
    end: 111,
    strand: -1,
    subfeatures: [
      { refName: 'chr17', type: 'CDS', start: 105, end: 111, phase: 0 },
      { refName: 'chr17', type: 'CDS', start: 100, end: 106, phase: 0 },
    ],
  })
  const residueAt = (start: number) =>
    connectedHoverTranscriptPos({
      naming: literalNaming,
      hovered: undefined,
      views: [msa('lgv', start)],
      mapping: slipped,
      connectedViewId: 'lgv',
      genomeViewReady: true,
    })?.transcriptPos
  expect([108, 105, 103, 100].map(residueAt)).toEqual([0, 1, 2, 3])
})
