import {
  DEFAULT_ALIGNMENT_ALGORITHM,
  alignTranscriptToEntity,
  alignmentQuality,
  isLowSimilarity,
  isoformAlignment,
  sameProtein,
  structureSeqVsTranscriptSeqMap,
} from 'p2s_mapper'

/** A 0-based position of one translation in another's numbering, undefined
 * where the other has no such residue. */
export type TranscriptLift = (position: number) => number | undefined

const nowhere: TranscriptLift = () => undefined

/**
 * Gives the lift from one transcript's numbering to another's. Transcripts
 * with one translation share their numbering, whatever features they came
 * from. Two others, a gene's isoforms or the orthologs of two species, are
 * numbered apart from the first residue only one of them has, so their
 * translations are aligned, each pair once. Two too unlike to be homologs, or
 * too long to align, lift nowhere: an alignment of theirs pairs residues by
 * chance.
 */
export function makeTranscriptLifts() {
  const lifts = new Map<string, TranscriptLift>()
  return (from: string, to: string): TranscriptLift => {
    if (sameProtein(from, to)) {
      return position => position
    }
    const key = `${from} ${to}`
    const known = lifts.get(key)
    if (known) {
      return known
    }
    const scored = alignTranscriptToEntity(
      to,
      from,
      DEFAULT_ALIGNMENT_ALGORITHM,
    )
    const maps =
      scored && !isLowSimilarity(alignmentQuality(scored.alignment))
        ? structureSeqVsTranscriptSeqMap(isoformAlignment(scored.alignment))
        : undefined
    const lift: TranscriptLift = maps
      ? position => maps.structureSeqToTranscriptSeqPosition[position]
      : nowhere
    lifts.set(key, lift)
    // one alignment serves both ways, so the two agree on every pair
    lifts.set(
      `${to} ${from}`,
      maps
        ? position => maps.transcriptSeqToStructureSeqPosition[position]
        : nowhere,
    )
    return lift
  }
}

export type TranscriptLifts = ReturnType<typeof makeTranscriptLifts>
