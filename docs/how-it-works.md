# How it works

The plugin links a genome view, a structure and the structure's annotation
through one mapping, codon to residue, which it computes in the browser each
time a view opens.

- [Genome to structure](#genome-to-structure-why-the-plugin-aligns-on-the-fly):
  the alignment behind the mapping, what it was checked against and what it
  cannot decide
- [Residue numbering](#residue-numbering-from-a-papers-r248-to-a-codon): the
  four numbers one residue has, and which the plugin computes with
- [UniProt feature tracks](#uniprot-feature-tracks): where the accession and the
  numbering of the tracks come from, per kind of structure
- [One encoding, every view](#one-encoding-every-view): one color scale behind
  the 3D cartoon, the alignment strip and the linear track

## Genome to structure: why the plugin aligns on the fly

The plugin maps a codon on the genome to a residue in a 3D structure by
translating the transcript's CDS and aligning that translation to the
structure's own sequence in the browser, every time a view opens. This section
records where that approach comes from, what it gets right, what it cannot get
right, and how the plugin decides which chain and which isoform to align.
Numbers below were measured on 2026-09-11 with the plugin's own aligner unless
another date is given. The modules named below — `extractStructureSequences.ts`,
`chooseMappedEntity.ts`, `pairwiseAlignment.ts`, `alignmentQuality.ts`,
`pdbUniProtMapping.ts`, `isoformRanking.ts` — are the `p2s_mapper` package's,
not this repo's.

### The precedent

Computing the mapping by pairwise alignment is not an invention of this plugin.
It is how the reference resources themselves are made:

- **SIFTS** (Velankar et al., _Nucleic Acids Res_ 2013; Dana et al., 2019) is
  the PDBe/UniProt cross-reference every structure viewer uses for UniProt to
  PDB residue numbering. It is produced by pairwise-aligning each PDB SEQRES to
  its UniProt sequence, with a taxonomy check to pick the accession. The
  plugin's `pdbUniProtMapping.ts` reads its output for feature tracks and to
  keep a fusion partner out of the mapping.
- **G2S, Genome to Structure** (Wang et al., _Bioinformatics_ 2018, from the
  cBioPortal group) maps genomic positions to PDB residues by aligning the
  protein sequence to SEQRES on demand, BLAST-based, and serves the result as an
  API. It is the closest published analogue to what the plugin does.
- **Mol\*, PDBe-KB and UniProt's structure viewer** all draw the same
  residue-level correspondence from SIFTS rather than computing it, so they are
  limited to the UniProt canonical sequence and to entries SIFTS has processed.

The plugin's variant differs in one deliberate way: it aligns **the transcript's
own translation**, not UniProt canonical. That keeps isoform differences visible
as gaps instead of silently mapping an alternate exon onto canonical numbering,
and it works for any structure with a sequence, including AlphaFold models,
Foldseek hits, and files the user opens by hand, none of which SIFTS covers.

### What the pipeline does

1. **Translate.** Core's `translateTranscript`, bundled so every host runs the
   same one, stitches the CDS subfeatures and translates with the NCBI table the
   feature's `transl_table` names, else the one the assembly's `geneticCodes`
   names for the contig (`{ chrM: 2 }` in the hub configs; v5 hosts only), else
   the standard code, applying any `transl_except`. GFF3 `phase` on the first
   CDS sets the frame; a 5' partial codon becomes a leading `&`, so residue 0 of
   the translation is the same partial codon that `g2p_mapper` assigns protein
   position 0. Core's bigGenePred adapter derives `phase` from UCSC
   `exonFrames`, so hub tracks carry it too. Only the terminal stop is stripped:
   an interior stop occupies a codon position, and deleting it would shift every
   later residue off its codon.
2. **Read the structure's sequence.** `extractStructureSequences.ts` takes each
   polymer entity's full sequence from molstar, SEQRES included, with the
   `label_seq_id` of every position carried alongside. See
   [residue numbering](#residue-numbering-from-a-papers-r248-to-a-codon) for why
   positions and ids differ. The sequence has exactly one letter per position.
   Molstar's `label` column does not: it spells a modified residue by its
   component id, so 4ZZJ's 7-residue peptide read `RHKALYLNLEF` and every later
   position was off. The plugin reads `code` instead, and takes a modified
   residue's parent letter (MSE is M) from the mmCIF canonical sequence.
   Alternate residues at one site collapse to one position.
3. **Choose the chain.** `chooseMappedEntity.ts` aligns the transcript to every
   distinct protein entity and keeps the one with the most identical residues
   over the shorter of the two sequences, plus a pseudocount of 5. Nucleic-acid
   entities are excluded by molstar's entity subtype, because A, C, G, T and U
   are amino-acid letters too and a DNA strand aligns as protein.
4. **Align.** `pairwiseAlignment.ts` is a Gotoh affine-gap dynamic program with
   BLOSUM62 and EMBOSS's protein defaults, gap open 10 and extend 0.5.
   Smith-Waterman is the default; Needleman-Wunsch is offered. Only mapped
   columns, those with a residue on both rows, become coordinate maps, so a
   residue in a gap never highlights. Mismatched columns are mapped, which is
   what keeps a point-mutant structure usable. The DP costs about 50 ns a cell,
   so a 4,000-residue protein takes most of a second and a complex of long
   chains several seconds. Steps 3 and 4 therefore run in the host's RPC worker
   (`src/AlignTranscriptRpc`). A chain identical to the transcript skips the DP
   and is mapped in place, without waiting behind the track renders queued in
   the worker at launch. The launch dialog's isoform ranking runs there too. A
   worker that rejects the call, as one an embedding app started without this
   plugin would, gets the DP run in place with a console warning.
5. **Report.** Each structure's row in the view header shows identity over the
   aligned columns and which of the transcript's residues they cover, and warns
   when fewer than 30% of the shorter sequence's residues are identical, or
   fewer than 80% for an alignment under 20 residues.

### Why the scores are what they are

**Identity over the shorter sequence, not a match count.** The commonest shape
of a p53 PDB entry is a short p53 peptide bound to a large partner. A raw match
count picks the partner: on 1H26, CDK2 accrues 58 scattered identities against
the 11-residue peptide's 11, and on 4ZZJ SIRT1 gets 63 against 6. The
Smith-Waterman score does not separate them either (56 vs 58). Dividing by
length does:

| entry | chain             | identical | over shorter |
| ----- | ----------------- | --------- | ------------ |
| 1H26  | p53 peptide, 11aa | 11        | 0.69         |
| 1H26  | CDK2              | 58        | 0.19         |
| 4ZZJ  | p53 peptide, 7aa  | 6         | 0.50         |
| 4ZZJ  | SIRT1             | 63        | 0.18         |
| 7K00  | best of 55 chains | 31        | 0.24         |

An earlier version divided by the entity's length alone. That penalised a fusion
construct on the correct chain: a 60-residue product fused to a 370-residue
carrier scored 0.14, and a random 10-residue decoy chain with 3 identities beat
it in 17 of 50 trials. Over the shorter sequence the fusion scores 0.92 and the
decoy 0.20. The pseudocount stops a two-residue fragment that happens to match,
a tRNA end in 7K00, from scoring 1.0.

**The low-similarity floor.** A local alignment always returns something.
Between two unrelated random proteins it mapped 27 columns at 300 × 300, 100 at
500 × 150 and 186 at 1000 × 400, and without a readout every one of those
columns was a live genome hover indistinguishable from a real mapping. Local
identity does not expose them: because Smith-Waterman picks the best-scoring
stretch, those chance alignments run at 30 to 37% identity over the columns they
chose, and p53 against a ribosomal protein gives 31 identities at a third
identity. Coverage does not either, since the 500 × 150 case covers two thirds
of the shorter chain. Identical residues over the shorter sequence does: 0.03,
0.20, 0.15 and 0.24 for the chance cases, against 0.9 or better for any
structure of the transcript's protein and about 0.6 for an ortholog. The warning
fires under 0.3 on that ratio. A short alignment has to be nearly perfect
instead: under 20 identical residues the floor rises to 0.8, which a real bound
peptide clears (1YCR's 15 p53 residues are all identical, 4ZZJ's 7 are one off)
and a 10-residue decoy with 3 identities does not; under 5 identical residues
nothing passes.

**Isoform ranking.** An isoform whose translation equals the structure's
sequence is chosen outright. Any SEQRES lacking Met1 or carrying a tag, which is
most experimental entries, never matches exactly, so among the rest the launch
dialog ranks by alignment score against the structure, then identical residues,
then the annotation's flagged transcript (MANE Select), then length. Ranking by
length alone chose the longest isoform every time. Ranking by identical residues
still chose a longer isoform whenever the structure lacked one of its exons,
because that isoform aligns every structure residue too, across a gap: on 1MH1,
Rac1b and its 19-residue insert tie Rac1 at 182 identical and won on length. The
gap penalty is what separates them. Measured 2026-09-12 against SIFTS' isoform
assignment for 55 structures, identical residues then length agreed 43 times and
the score 47, with no case lost. The remaining 8 are exact score ties between
isoforms that differ only outside the structure, where SIFTS names the canonical
isoform and length picked the longest; the flagged transcript now leads there.

The dialog has to rank against the right chain first. It compares with a chain
some isoform translates to exactly, else the chain `chooseMappedEntity` picks
for the longest isoform. Falling back to the first chain ranked p53's isoforms
against CDK2 on 1H26, where p53β, which ends before the bound peptide, won on
chance identities to the kinase.

### Checked against SIFTS

Measured 2026-09-12 on 70 RCSB entries: 112 pairings of an entry with a UniProt
accession SIFTS maps into it, 63 of them with more than one protein chain to
choose from. The UniProt sequence stood in for the transcript's translation, the
entity sequences were the ones the plugin extracts, and the truth was SIFTS'
residue-level mapping.

- **Chain choice:** 112 of 112 agree.
- **Residues:** 28,130 map to the position SIFTS gives and 113 do not. 76 of the
  113 are 1UBQ on polyubiquitin, whose nine copies are identical, so SIFTS'
  choice of copy and the plugin's are equally right. 34 are 5G53, where SIFTS
  itself is wrong: it maps the structure's `KQLQKDKQVYRA` to Gαs 151 rather than
  28, where that sequence is.
- **Onto the wrong protein:** 351 residues mapped onto residues SIFTS assigns to
  a fused partner, all in engineered constructs: β2AR, D3R, A2A, μOR and NTSR1
  receptors fused to T4 lysozyme or BRIL, and a Gα chimera in 6OIJ. The plugin
  now unmaps them (see chimeras below): 0 remain, with the 26,463 agreeing
  residues and the 5 missed ones unchanged.
- **Unmapped:** 302 residues SIFTS maps sit on a second chain of the same
  product (insulin's A chain in 4INS, nsp7 and nsp8 in 7BV2), which the plugin
  does not map, since it maps one chain per transcript.

Chain choice and residue agreement are an easy test: SIFTS is itself
alignment-derived, and UniProt canonical is close to every SEQRES here. The
translation step it skips is checked separately below.

### Checked against GENCODE's translations

The SIFTS check starts from a protein sequence, so it says nothing about the
step before: turning a GFF3 transcript into a protein and each residue back into
genome bases. Measured 2026-09-12 on 6,015 GENCODE v44 protein-coding
transcripts (every one on chr21, chr22, chrY and chrM, the selenoproteins, and
3% of genes elsewhere). Features came from JBrowse's own `Gff3Feature` over
gff-nostream, bases from the hosted hg38 FASTA, and the plugin translated them
exactly as a launch does. The reference was GENCODE's published
`pc_translations.fa`.

- **Translation:** 5,998 match. Of those, 4,871 match letter for letter. The
  rest differ only in notation: a partial codon at either end written `&` where
  GENCODE writes `X` or nothing, selenocysteine as `*` where GENCODE writes `U`,
  and a non-ATG start (CTG read as L where GENCODE writes M).
- **Codon to genome:** for all 2,589,369 complete codons, the bases `g2p_mapper`
  assigns to a residue translate to that residue, and each of those bases maps
  back to it.
- **Real differences, 17:** all 13 mitochondrial proteins, because GENCODE's
  chrM CDS lines carry no `transl_table` and the plugin translated them with the
  standard code, so TGA read as a stop and ATA as I. Using the assembly's code
  fixes 12; MT-ND2 still starts with I, the non-ATG start again. Three are
  stop-codon readthrough (MPZ, AQP4, VEGFA), where GENCODE writes `X` at the
  read-through stop. GPX4-207 ends on a selenocysteine, which the plugin strips
  as a terminal stop.

Every remaining difference is one substituted residue or one at an end of the
protein, so none moves a later position.

### What alignment cannot decide

These are the cases where sequence alone has no answer, and the reason the chain
picker and the manual-alignment import exist:

- **Tandem repeats and duplicated domains.** A structure of one repeat aligns to
  whichever copy in the transcript scores highest; identical copies resolve to
  the first. Zinc-finger arrays and other near-identical repeats can map a
  fragment onto the wrong exon with high identity.
- **Paralogs in one complex.** Two paralogous chains both align well to the
  transcript; the picker takes the higher identity, which may be a coin flip for
  a recent duplication.
- **Chimeras.** On 2RH1, the β2-adrenergic receptor fused to T4 lysozyme, the
  local alignment bridges the fusion boundary and scatters 33 ICL3 residues onto
  lysozyme. Every GPCR fusion construct in the SIFTS check does the same, up to
  85 residues on 3PBL. Sequence cannot fix it: BLAST's 11/1 gap costs do not
  help (361 residues against 351), and unmapping 10-column windows under 50%
  identity removes only 186 of the 351 while losing 9 correct residues. For an
  RCSB entry the plugin asks SIFTS which protein each residue belongs to, takes
  the transcript's own protein to be the one whose residues the alignment pairs
  identically most often (plus a pseudocount of 5, as the chain picker scores
  chains), and unmaps any aligned residue SIFTS assigns to another protein
  (`fusionPartnerPositions`). Counting covered residues instead chose the wrong
  protein for a short product on a long carrier: TP53's 11-residue peptide fused
  to CDK2 covers 11 residues against 224 chance pairs on the kinase. Nothing is
  unmapped unless the chosen protein reaches half identity. SIFTS segments are
  matched by chain, because a PDB-format file numbers its entities differently.
  On the 70 entries the 351 residues went to 0 with no correct residue lost. A
  chimera of related proteins, such as 5AFH's α7/AChBP, keeps only the
  transcript's own part mapped, although the AChBP part sits at equivalent
  positions. An imported alignment, from the manual import or a spec, is used as
  given, which is the way to map such a part. Without SIFTS (AlphaFold,
  Foldseek, a user's file, RCSB unreachable after two retries) the alignment is
  used as is.
- **Products split across chains.** Insulin's A and B chains, or a viral
  polyprotein's cleavage products, each align to a separate stretch of one
  transcript. The picker maps the best of them and leaves the rest unmapped.
- **Remote homologs.** A Foldseek hit or an ortholog's AlphaFold model maps
  equivalent positions, which is what the user asked for, but with the identity
  a homolog has. The header readout is the only indication.

SIFTS could resolve the first four for RCSB entries, because the depositors
declared which UniProt range each segment is. The plugin uses it for chimeras
and feature tracks only. Repeats and paralogs would need SIFTS' segments to
choose the chain and the copy, which only helps when the transcript's UniProt
accession is known and its sequence matches the transcript's.

### Known limitations of the aligner itself

- Gap costs of 10 and 0.5 are more lenient than any BLOSUM62 setting BLAST
  supports, and past the point where chance local alignments stay short. Between
  random sequences at background composition, Smith-Waterman maps about 60
  columns at 200 × 200 and 1,900 at 3,200 × 3,200, against 27 and 62 at BLAST's
  11/1 (2026-09-12). That is where the 58 chance identities with CDK2 above come
  from; at 11/1 CDK2 gets 9. On structures of the transcript's own protein the
  two settings map the same residues, and 10 of 14 real homolog pairs map
  identically, so the difference is confined to divergent regions and chance
  hits. Changing it means recalibrating the floors above, and the stepped floors
  there are not monotone: 19 identical residues over 25 warn while 20 over 66 do
  not.

- The Needleman-Wunsch option charges end gaps, unlike EMBOSS needle's default,
  so a fragment against a full-length transcript pays for the unaligned termini.
  It still lands contiguously in tests, but semi-global scoring would make it
  the natural choice for fragments.
- The dynamic-programming table is capped at 40 million cells, about 2 s and 40
  MB of traceback. A transcript the size of titin (34,350 aa) cannot be aligned
  to any chain over about 1,160 residues; the view reports this instead of
  aligning. Nothing real comes near the cap otherwise: RYR1 (5,038 aa) against
  its own chain is 25 million cells. Now that the DP runs in the worker, the cap
  bounds memory rather than a frozen tab, so raising it is a p2s_mapper change
  and a question of how long a user will wait.
- A modified residue in a PDB-format file reads as `X`, since the format has no
  canonical sequence to name its parent, so a selenomethionine scores as a
  mismatch against the transcript's M. It still aligns through.
- An ambiguous codon renders as `&`, scored as an unknown residue.
  Selenocysteine reaches the aligner as `*` on the transcript row and `U` on the
  structure row, a mismatch that aligns through.

## Residue numbering: from a paper's R248 to a codon

The same amino acid has up to four numbers depending on who is counting, and the
plugin's job is to keep them straight so that a hover on the genome lights the
right atoms and a paper's "R248" lands on the right codon. This section is the
map between them, using p53 in the crystal structure
[1TUP](https://www.rcsb.org/structure/1TUP) as the worked example throughout.

### Four numberings of one residue

1TUP holds p53's DNA-binding core, residues 94 to 312 of the 393-residue
protein, so its chain starts in the middle of the sequence. The arginine that
every cancer paper calls **R248** is described four ways:

| numbering                                 | R248 in 1TUP | who uses it                                                           |
| ----------------------------------------- | ------------ | --------------------------------------------------------------------- |
| **Position**: 0-based index in the chain  | 154          | every computation in this plugin                                      |
| **`label_seq_id`**: mmCIF standard, 1..N  | 155          | Mol\* addresses residues by it; SIFTS reports it as `residue_number`  |
| **`auth_seq_id`**: what the authors wrote | 248          | papers, Mol\*'s hover label (`ARG 155 [auth 248]`), the ruler         |
| **UniProt position** on the full protein  | 248          | UniProt features, ClinVar `p.Arg248Gln`, the transcript's translation |

For an AlphaFold model all four agree apart from the 0/1 offset, because the
model covers the whole protein and is numbered from 1. That is why the mismatch
went unnoticed while the plugin only opened AlphaFold models, and why it matters
as soon as a crystal fragment is opened beside one.

Author numbering and UniProt numbering usually coincide for a well-deposited
entry, but not always: tags, engineered residues and chimeric constructs break
it, and 1YCR's p53 peptide is numbered 15 to 29 because that is the stretch of
p53 it contains. The plugin never assumes they agree; it asks SIFTS.

### What the plugin computes with

Every stored or derived coordinate is a **position**: `initialSelection`, the
clicked ranges, the hover, the pairwise alignment maps, feature layouts. That is
the one numbering that is guaranteed dense and zero-based whatever the file, so
it is the only one arithmetic is done in. p2s_mapper's `coordinates.ts` brands
the three internal spaces (structure position, transcript position, alignment
column) so the compiler rejects mixing them.

Two conversions leave that space, and each is done in exactly one place.

#### To Mol\*: `label_seq_id` through `Entity.seqIds`

Mol\* selects and highlights residues by `label_seq_id`. It is `position + 1`
for any mmCIF with an `entity_poly_seq` category, which is all of RCSB and
AlphaFold, and for PDB files carrying SEQRES records. It is **not** for a
SEQRES-less PDB file, where Mol\* numbers the observed residues by author
numbering, so a chain starting at residue 94 has ids 94.. and an unobserved loop
leaves a hole. `extractEntities` therefore keeps the real ids per position
(`Entity.seqIds`) and every crossing goes through `toLabelSeqIds`,
`rangeToLabelSeqIds` and `makeLabelSeqIdIndex` in p2s_mapper's
`extractStructureSequences.ts`. Adding 1 anywhere else is the bug this replaced.

#### To the user: `auth_seq_id` through `Entity.authSeqIds`

The ruler under the alignment and the hover line in the header show author
numbering, read from the atomic hierarchy when the structure loads. A residue
with no atoms has no `auth_seq_id` of its own, so `fillAuthSeqIds` gives it the
offset of the nearest observed residue before it, which keeps a disordered loop
counting the way the paper does. A file with no atomic hierarchy falls back to
`label_seq_id`, which for a SEQRES-less PDB is already the author numbering.
`residueNumber(entity, position)` is the single accessor.

This is display only. Changing what the ruler says changed nothing about what is
selected or sent to Mol\*.

### Naming a residue in a session spec

A spec can seed the selection three ways, per structure, each taking one range
or an array of them:

```json
{ "pdbId": "1TUP", "initialTranscriptResidues": { "start": 248, "end": 248 } }
{ "pdbId": "1TUP", "initialResidues": { "start": 248, "end": 248 } }
{ "pdbId": "1TUP", "initialSelection": { "start": 154, "end": 155 } }
{ "pdbId": "1TUP", "initialTranscriptResidues": [
    { "start": 120, "end": 122 }, { "start": 241, "end": 248 }, { "start": 273, "end": 280 }
] }
```

The array form lights each range on its own, as an interface or a set of contact
sites needs; the single-range form is what sessions saved before it carry, and a
snapshot keeps whichever form it was given.

`initialTranscriptResidues` is 1-based inclusive numbering of the transcript's
own translation, the numbering a UniProt feature or a domain map counts in. It
resolves through the pairwise alignment, so it lands on the right residues of
any structure the transcript aligns to, whatever the file calls them, and
selects only the structure residues the transcript pairs with: a domain running
past a fragment's end selects what the fragment holds, and a range across 2RH1's
receptor loop selects the receptor either side and not the T4 lysozyme fused
between, which the alignment unmaps once SIFTS answers. It waits for the
structure to settle (loaded, aligned, SIFTS answered), because for a fusion the
alignment changes once SIFTS unmaps the partner. `initialResidues` is inclusive
author numbering, the way a site is cited, which for 1TUP happens to agree with
UniProt but for haemoglobin's mature-numbered chains is off by one; it selects
only residues numbered in range, so 2RH1's lysozyme, numbered 1002–1161, stays
out of a receptor range. `initialSelection` is 0-based half-open positions, for
callers that already computed them. All three light the same residues: magenta
in Mol\*, a band per run of coding bases on the connected genome view, a box per
run in the alignment. The view then frames the selection in the 3D canvas once
every structure has loaded and superposed.

`initialResidues` cannot be resolved when the snapshot is read, because the
numbering lives in the file. The structure model waits (a MobX `when`) until the
entities are loaded **and** the transcript's entity has been chosen, then
converts through `residueRuns`. The second condition matters: before the
alignment picks the p53 chain, the fallback entity is `entities[0]`, which in
1TUP is a DNA strand. The seed fires once, so a user who clears the selection
afterwards is not overruled. A range the fragment does not contain selects
nothing rather than something else.

### Selecting a residue from outside

Whatever drives a live view, a page script or an agent, selects the same way
through a structure's `focusResidues` action, which takes the three numberings
as one object, puts every other structure's selection down, and moves the camera
and the connected genome view:

```js
await view.structures[1].focusResidues({ residues: { start: 248, end: 248 } })
await view.structures[0].focusResidues({
  transcriptResidues: [{ start: 94, end: 102 }],
})
await view.structures[0].focusResidues({ positions: { start: 154, end: 155 } })
```

`focusResidues` waits until the view has settled, as the seed's framing does:
the transcript's chain chosen, the alignment made and, with several structures,
superposition done. It resolves to the position runs it selected, and rejects if
the view has not settled within `{ timeout }` ms (two minutes by default). A
target naming no residue of the structure selects nothing and leaves the camera
alone. The view menu's **Go to residue...** does the same for a reader: it takes
`248`, `R248`, `A:248` or `245-250` in the author numbering of the structure
whose alignment is open, and says so when the structure has no such residue or a
different letter there. A chain prefix only names the protein: the residue is
lit on every copy of the mapped chain, so `B:248` in 1TUP lights 248 on A, B and
C. It takes an insertion code too: in an antibody's Kabat numbering `100A` is
one residue, `100` the one before it, and `100-101` takes 100A and 100B between
them. A residue the file numbers but has no atoms for lights nothing in 3D. A
click is still the user's: a click in the alignment or on a feature bar selects
without moving the camera, and a click in Mol\* gets Mol\*'s own focus. Once the
user has set or cleared a selection, a seed that resolves later is dropped.

### Placing UniProt features on a fragment

UniProt annotates the full-length protein, so drawing the DNA-binding region on
1TUP takes the UniProt-to-structure offset, which is not constant across a
construct. SIFTS supplies it per segment for a PDB entry, and an AlphaFold model
needs none: UniProt position `p` is position `p - 1`.
[UniProt feature tracks](#uniprot-feature-tracks) has the details.

### The whole chain, hover on the genome to atoms in Mol\*

1. `session.hovered` gives a 1-based display coordinate on some reference; the
   transcript's `refName` must match or the hover is ignored (a numerically
   overlapping coordinate on another chromosome is not this protein).
2. `g2p_mapper` (0-based, half-open) turns the base into a transcript residue
   position.
3. The pairwise alignment maps transcript position to structure position, or to
   nothing if the residue sits in a gap.
4. `Entity.seqIds[position]` gives the `label_seq_id`, which `setMolstarLoci`
   selects on the mapped entity only, so a homodimer's other copies and any
   binding partner stay dark.
5. The structure's header row reads `residueNumber(position)` and says
   `248, ...`.

The click path runs the same chain in reverse from a Mol\* pick, whose
`label_seq_id` is converted back to a position through `makeLabelSeqIdIndex`,
then through the alignment to a transcript position and through `p2gCodon` to
the codon's genome span, which is what the genome view is navigated to.

### Numbers verified on real files

Measured on the hosted nightly with the TP53 session from the tutorial:

| structure          | position 0 | position 154 |
| ------------------ | ---------- | ------------ |
| AlphaFold P04637   | 1          | 155          |
| 1TUP (p53 core)    | 94         | 248          |
| 1YCR (p53 peptide) | 15         | 155          |

The e2e suite pins the 1TUP row: `initialResidues: { start: 248, end: 248 }`
resolves to positions 154..155 and the ruler under the panel carries a 250 tick.

## UniProt feature tracks

The protein view draws UniProt's annotation of the structure's protein —
domains, sites, variants — as tracks under the alignment (`useUniProtFeatures`).
Each track needs two things: the UniProt accession, and how UniProt positions
line up with the structure's own residue numbering. Where each comes from
depends on the kind of structure.

### AlphaFold DB models

The filename answers both. The URL carries the accession, and the model _is_ the
UniProt sequence, so UniProt position `p` is structure position `p - 1`.

That holds for the entry's own model. AlphaFold DB also folds isoforms
(`AF-P04637-7-F1` is p53's Δ133 isoform), and the view opens one when the
transcript translates to exactly that sequence. UniProt publishes features for
the entry only, numbered for the canonical sequence, so on an isoform model the
view shows no UniProt tracks and a line saying why. Drawn one to one they sat on
the wrong residues: R248 of the entry on a histidine 132 residues from the real
one. The genome mapping and the pLDDT track are the model's own and are
unaffected.

### PDB entries

The URL answers neither. It has no accession, and the deposited construct is
usually a fragment, often tagged or engineered, so the numbering is offset —
1TUP's p53 chain starts at UniProt 94, 6VXX's spike has SEQRES 33 = UniProt 14,
and the offset is not even constant across a construct.

The plugin resolves both from the entry's UniProt alignment, the
[SIFTS](https://www.ebi.ac.uk/pdbe/docs/sifts/) correspondence as RCSB's data
API republishes it (p2s_mapper's `fetchPdbEntry`, read here by
`structureUniProt.ts`), which gives a per-segment correspondence. It uses only
the segments for the entity it mapped to the transcript (with no transcript, the
chain picked on the structure's row): a heteromer maps each chain to a different
accession, so the wrong one would annotate the wrong protein.
`entity_beg_seq_id` in that API is the 1-based SEQRES/`label_seq_id` index, i.e.
this plugin's structure position + 1.

The plugin infers a PDB id only from URLs on the PDB archive hosts, so a
user-supplied model named `1abc.cif` can't inherit that entry's annotations.

### Your own models

A model you folded yourself has neither an accession nor SIFTS. A `uniprotId`
beside its `url` supplies the accession:

```js
{ url: 'https://example.org/folds/TP53_model_0.cif', uniprotId: 'P04637' }
```

`url` still decides which file opens. The plugin then treats the model like an
AlphaFold DB one and places UniProt position `p` at residue `p`, so only add the
accession to a full-length model of the canonical UniProt sequence numbered
from 1. For a domain, a construct or another isoform, leave it off: no tracks is
better than tracks drawn on the wrong residues.
[Your own structures](launching.md#your-own-predicted-structures) covers the
rest of that route.

### What the tracks show

The tracks drop a feature outside the modeled region rather than draw it at a
misleading residue. The feature tooltip names both numberings when they differ,
so a bar reading "UniProt position 102-292" on a fragment also says which
structure residues it covers. None of this affects the genome mapping, which
comes from aligning the transcript's translation either way;
[residue numbering](#residue-numbering-from-a-papers-r248-to-a-codon) follows
one residue through every numbering involved.

Each type paints the color `UNIPROT_FEATURE_COLOR` (`uniprotFeatureTypes.ts`)
gives it, a categorical color object over `type`. The 1D protein view's UniProt
features track reads the same object for its `color`, and its `facet.domain` is
the object's `domain`, so both views order and color a type alike. A type the
object does not list paints its `unknown` grey. A host built before 2026-10-03
refuses `unknown`, and with it the whole track.

### Rows from the alignment

When an MSA view connected to the structure's genome view shows domains, a
section titled **From the alignment** sits above the UniProt tracks, whatever
the view colors by:

- One row per accession of msaview's `connectedDomains`, in the order of
  `colors.accession`'s `domain`, named by its `names` and filled from its
  `range`, as the alignment draws it
- A row draws one bar per run of residues in consecutive columns, which gives a
  site many short bars and a domain one bar per gap-free stretch of the
  alignment
- Clicking a row selects every residue of its accession on the structure, and
  hovering a bar lights its alignment columns, as a UniProt bar does
- The rows never overlap, so each overlap of domains and sites reads as two rows

The UniProt tracks keep their type colors, since they come from another source.

## One encoding, every view

A structure viewer colors residues, a genome browser draws tracks, and a
sequence panel shades letters. This plugin puts all three on one screen, joined
by the genome coordinate, so it can do what none of them does alone: show one
variable the same way in every view. Grammar-of-graphics terms fit the idea: a
variable (pLDDT, hydropathy, conservation) is the data, the genome → transcript
→ structure mapping is the coordinate transform, a palette with its cuts is the
scale, and the 3D cartoon, the alignment strip and the linear track are three
geoms drawing the same mapping.

### What already works this way

**One color channel, one preset per field.** The view's color is JBrowse's
`encoding: { color }` channel (a `field`, a `scale`, a `legend`), and
`src/ProteinView/color/presets.ts` holds each residue field's defaults in the
host's `FieldPreset` form:

- `plddt`, a threshold scale over AlphaFold's four confidence bands, painted by
  the alignment strip, its legend and the 1D confidence track, and in 3D by the
  same scale.
- `hydrophobicity`, a linear Kyte-Doolittle ramp with `domainMid: 0`.
- `residueName`, `secondaryStructure` and `moleculeType`, ordinal scales that
  carry Mol\*'s own tables, held to them by a test; `chain`, `structure` and
  `exon`, ordinal scales dealt as the host's color channel deals a genome
  track's values, each its own slot of the wide palette; `mappedChain`, a closed
  ordinal of mapped, ligand and other.
- Any column a `lookup` step in `transform` joins on: a genome track's features
  under each codon, ClinVar's or AlphaMissense's records, the connected MSA's
  features, or values the session gives per residue. `alphaMissense`, a linear
  ramp with `domainMid: 0.5`, and `clinvarPathogenicCount`, a threshold scale,
  are such columns, kept with their scales in
  `src/ProteinView/color/sources.ts`, as are `alignmentDomain` and
  `alignmentSite`, ordinals in the colors the connected MSA deals.

A copy of the host's color code (`src/vendor/jbrowse-color`, synced by
`pnpm sync-host-color`) resolves every scale, and `color/paint.ts` turns the
resolved scale into colors: one painter for the 3D cartoon (through the Mol\*
theme in `color/proteinColorTheme.ts`), the alignment strip's rows, the key and
the sticks. A test holds the painter to the `@jbrowse/core` devDependency, color
for color. `UNIPROT_FEATURE_COLOR` is the categorical object over UniProt's
feature types.

**The legend comes from the scale, not beside it.** The header's key is built
from the resolved scale (`colorKeyOf` in `color/resolve.ts`), the same one that
paints the cells, and the strip legends read it too. A new palette therefore
can't ship with a key that disagrees with it.

**Every cross-view link goes through the genome.** A structure hover reaches
msaview as genome highlights, and an MSA hover reaches a structure through
genome → transcript → structure (`connectedHover.ts`). No view addresses another
by column or residue index, which is why a color from the alignment can reuse
the same path.

Two failures show the principle at work. Before 2026-09-25, the menu's
"Hydrophobicity (Kyte-Doolittle)" drew Mol\*'s Wimley-White theme, which runs
green for hydrophobic where the strip runs orange, and the linear pLDDT track
drew two colors split at 50 where the other views drew four bands. Neither
failure threw an error, and a reader had no way to tell which view was right.

### Any genome track on the structure

A JBrowse session already holds per-base data a structural biologist wants on
the cartoon: phyloP conservation, gnomAD constraint, ClinVar density, a user's
own bigWig. A `lookup` step in the view's `transform` joins a track's features
under each residue's codon, reduced by `mean`, `max`, `min` or `count`, and the
color, a structure's `filter` or both read the column
([per-residue values](per-residue-values.md)). The path:

- the plugin fetches genome data through the host's `CoreGetFeatures` RPC
  (`trackScoresSource.ts`);
- the structure model maps each residue to its codon (`p2gCodon`) and places the
  column's values on the mapped entity.

The 3D theme reads those values from a registry the view owns, keyed by Mol\*
model (`placedValueRegistry.ts`), because a Mol\* theme receives its data as
serializable params and per-residue arrays for every structure and every NMR
model do not belong there. A structure's `filter`, a selection over concrete
`label_seq_id`s, takes the same values without the registry. Values a session
keys by site (`from.key` `"site"`) skip the alignment and are read by author
chain and number, on any chain. The `lookup` step is the plugin's own; the host
has none, and a later host `lookup` step on the mark display would let a JBrowse
display read the same step.
