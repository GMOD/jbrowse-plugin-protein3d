# Mol\* traps, with the measurements

The rules are in `src/ProteinView/CLAUDE.md`; this page is why.

## The wrong parser fails silently in one direction

- **PDB text parsed as `mmcif`** throws in the tokenizer
  (`Unexpected token. Expected data_, loop_, or data name.`).
- **mmCIF text parsed as `pdb` does not throw.** A real RCSB `.cif` read as PDB
  produced ~5800 misread atoms and zero polymer entities; a short one produced a
  trajectory with `frameCount === 0`. The view loads with no sequence, no
  alignment and no genome mapping.

A load from inline `data` has to guess, since a snapshot has no filename, so
detection sniffs content (first non-comment line starting with `data_` ⇒ mmCIF)
in p2s_mapper's `structureFormat.ts`, as the default `parseStructureTrajectory`
applies to data and urls alike. The view, the launch dialog and the harness all
load through it; per-caller detection was the bug this replaced. A parse that
yields no frames throws, naming the parser.

## Read structures from the live state tree

`plugin.managers.structure.hierarchy` (`findStructure`, `current`, and the
component refs `updateRepresentationsTheme` takes) is a snapshot Mol\*
republishes only on some state events, and on none while a data transaction is
open anywhere in the plugin. Color, removal and superposition run the moment a
load lands, exactly when it can lag, so they find a structure's cell through
`structureRootCell` (the substructure-parent map, updated on every object event)
and walk the state tree from there. The tests that pin this load a structure
inside an open `dataTransaction`; through the snapshot, color and superposition
skipped it and removal left it in place.

## `structurePosition + 1 === label_seq_id` only sometimes

Mol\* builds a polymer entity's sequence two ways:

- **`entity_poly_seq` present** → `Sequence.ofResidueNames(mon_id, num)` over
  the full SEQRES; `num` is 1..N contiguous, so index `i` has `seqId === i + 1`.
  True for all RCSB mmCIF, all AlphaFold, and PDB files carrying SEQRES (Mol\*
  synthesizes the category from them; verified on 1TUP.pdb and 6VXX.pdb).
- **No `entity_poly_seq`** → `StructureSequence.fromHierarchy` windows
  `label_seq_id` over only the observed residues. A SEQRES-less PDB numbered
  from author residue 94 reports seqIds 94.., and an unobserved loop leaves a
  hole, so the offset is not even constant.

The second case reaches users through the "File or URL" tab (trimmed or
modeling-tool output) and through `caCoordsToPdb`, which emits no SEQRES and
survives only because it numbers from 1. Source of truth:
`mol-model-formats/structure/basic/sequence` in Mol\*. `docs/how-it-works.md` is
the user-facing map.

## `sequence.code`, not `sequence.label`

`label` spells a residue with no one-letter code by its component id (MSE, TPO,
ACE) and an alternate site as `(S|P)`, so the string outgrows `seqId`. Reading
it shifted 12 of 122 entities in a 72-entry sample (1H26's phospho-CDK2, 4ZZJ's
peptide as `RHKALYLNLEF` for 7 residues, 1GZM's chain by two from its N-terminal
ACE); residues disagreeing with SIFTS went from 113 to 1,145. The fixtures are
RCSB's one-letter sequences and the stubs handed `label` single letters, so no
test saw it. `extractEntities` reads `code`, takes parent letters from
`entity_poly.pdbx_seq_one_letter_code_can`, and matches RCSB's FASTA on all 122.

## `alignment`, not `pairwiseAlignment`

For an RCSB entry the model's `alignment` getter unmaps residues SIFTS gives
another protein (`fusionPartnerPositions`), so the two differ in length for a
fusion. On 2RH1 (β2-adrenergic receptor fused to T4 lysozyme) the local
alignment scattered 33 ICL3 residues onto lysozyme; 351 such residues across 70
entries went to 0 with no correct residue lost. Which protein is the
transcript's is decided by identity over the residues each covers, not by how
many it covers: a count unmapped an 11-residue p53 peptide fused to CDK2 and
kept 224 chance pairs. `docs/how-it-works.md` has the rest.

## One load is one Mol\* structure per model

The `all-models` preset turns an NMR ensemble into one Mol\* structure per
model, so a structure of the view holds `molstarStructures`, all of them. Color,
highlight and selection address every one; superposition places the first and
moves the rest with it; removal goes by the trajectory. Keeping only the first
colored 1 of 1D3Z's ten models.

The e2e leg `colors every model of an NMR ensemble` failed once in about 35 runs
with 1 of 10 recolored, and never under CPU throttling or delayed replies. A
hierarchy snapshot taken after the first model was built would give exactly
that, and color no longer reads the snapshot, but the failure was never
reproduced to prove it. A repeat means the cause was something else.

## Everything on one plugin hears everything

Every structure of a view subscribes to the same plugin's interactions, and
AlphaFold models are all entity 1, so hovering mouse residue 100 lit human
residue 100 and its codon. `interactionPosition` checks the Mol\* model id
against every model the load created (an NMR ensemble has twenty). Mol\*'s
select and highlight channels are plugin-wide too; set per structure, the clear
before each one wiped the others' selection.

Mol\* model ids survive superposition: `TransformStructureConformation` builds
units with `applyOperator`, which keeps `unit.model`, and symmetry assemblies do
the same. No unit test reaches this.

## The ready marker

`protein-view-ready` and JBrowse's `showLoading` read one per-structure
`loading` getter: loaded into Mol\*, aligned, and SIFTS answered for a PDB
entry. Reading only the alignment, which is not pending before a structure has a
sequence, flipped the marker 3–6 s before the structure loaded, and the e2e's
multi-structure leg passed only because of that.

With several structures loaded the marker, and the view's `settled` that framing
and `focusResidues` wait on, also wait for superposition: no run under way
(`superposing`), and the loads the last run covered (`superposedKeys`) are the
loads Mol\* holds now, by identity. A count of covered loads read as done while
a chain pick, an imported alignment or an assembly switch re-superposed the same
number, and the run's camera reset then undid a framing. A structure that failed
to load is in neither set.

## A saved camera and its clipping

A view's `camera` is applied once, when its structures settle; a later settling
only clips to the new scene (`keepSavedCamera`), and a superposition leaves out
its reset. A saved camera sets `manualReset`, under which Mol\* updates neither
`radius` nor `radiusMax` when a structure is added. Adding the AlphaFold MET
model to the MET exon 14 figure grew the scene from 35 to 85 Å; under a camera
left alone the model's near strands were cut and its far ones lost in fog, 16%
of the canvas. Read the scene's radius from the scene a reset's `snapshot`
function is given; `canvas3d.boundingSphere` is a sphere refreshed only when
Mol\* itself asks the scene for it, and read 79 Å where the scene was 97.

## Superposition

Mol\*'s `tmAlign` flattens every chain it is given into one with no breaks, so a
partner, a second copy or DNA steered the fit: 7OW4's MHC heavy chain landed on
the NRAS model with the NRAS peptide 15 Å from its own residues, 1TUP put copy C
rather than A on the p53 model, and the logged RMSD (38 Å for a 0.9 Å fit) meant
nothing. `superposeStructures` aligns one copy of each load's mapped chain, the
first drawn (also the copy highlight labels sit on), waits for every alignment
and, for a PDB entry with one, for the SIFTS answer that unmaps a fusion
partner, and re-runs when a load's Mol\* structures, mapped chain or
SIFTS-trimmed alignment change.

Measured thresholds:

- **The TM-score gate is normalised by the shorter chain, not the pivot.** By
  the pivot, 1TUP's 196-residue core on the 393-residue p53 model scores 0.49
  for a 1.06 Å fit; by the shorter chain, 0.98.
- **The same protein's chains lie on the rigid core of their transcript pairs,
  not on TM-align.** With 30 or more pairs at 50% identity, `coreFit` searches
  as TM-score does (windows of consecutive pairs, Kabsch, keep pairs within the
  search cutoff, refit, best score over all pairs, then tighten at 4, 3 and 2
  Å). Measured 2026-12-18 on CA traces mapped to UniProt through the plugin's
  own parse and alignment, when the score was still TM-score (the next point
  replaced it); TM is the TM-score over the transcript pairs as placed, core the
  pairs within 3 Å and their RMSD:

  | pivot / mobile (pairs)             | before: method, TM, core                         | plain pair fit | core fit         |
  | ---------------------------------- | ------------------------------------------------ | -------------- | ---------------- |
  | AF-P01111 / AF NRAS-SOS1 (189)     | TM-align .893, 164 @ .64                         | .831, 154      | .893, 164 @ .64  |
  | 4AKE / 1AKE adenylate kin. (214)   | TM-align .684, 129 @ 1.41                        | .566, 59       | .684, 130 @ 1.43 |
  | AF-P69441 / 1AKE (214)             | TM-align .984, 211 @ .63                         | .984, 211      | .984, 211 @ .62  |
  | 1CLL / 1CFD calmodulin (144)       | pairs .250, 5 @ 2.48 (TM-align .42, so fallback) | .250, 5        | .379, 35 @ 1.93  |
  | AF-P0DP23 / 1CFD (148)             | TM-align .504, 38 @ 2.05                         | .496, 32       | .504, 39 @ 1.98  |
  | 1TUP / AF-P04637, either way (196) | TM-align .981, 193 @ .54                         | .980, 194      | .981, 193 @ .54  |
  | 1OMP / 1ANF maltose-binding (370)  | TM-align .800, 188 @ 2.07                        | .798, 146      | .801, 174 @ 2.06 |

  The core fit scores at least TM-align's TM-score on every case, and finds the
  fold the fallback missed on calmodulin, whose apo and calcium-bound lobes
  TM-align scores under 0.5. Its 3 Å core is smaller only on maltose-binding
  protein (174 against 188), where it places more within 5 Å (303 against 296).
  The old note's "plain fit 4.00 Å against TM-align's 3.14" on NRAS compared a
  plain fit's all-pair RMSD with TM-align's own over its aligned residues; over
  the transcript pairs TM-align now reads 4.39 Å, the core fit 4.38, both 164
  pairs at 0.64 Å with the tail (170–189) left off. It costs 15–80 ms here,
  where TM-align took 25–130; at most 100 windows of each length keep 2000 pairs
  to about 0.2 s, 3 s with every window. TM-align stays for a structure with no
  transcript and a homolog under 50% identity; a peptide under 30 pairs (7OW4,
  1YCR) keeps the plain fit on all its pairs.

- **The core fit's score is TM-score's with its distance scale capped and its
  tail cut.** TM-score counts a pair half at d0, which grows with the chain (7.4
  Å at 422 pairs) and never stops counting, so on two domains joined by a
  flexible linker a placement between the two beat one on either: PAX6's
  isoforms (P26367 on P26367-2) lay with 52 residues within 3 Å at 2.21 Å, where
  a fit on the paired domain alone lays 155 at 0.70. `coreFit` now weighs a pair
  by Tukey's biweight, half at d0 or 3.25 Å, whichever is less, and nothing past
  1.85 times that (6 Å). Measured 2026-12-31 on CA traces paired by a
  Smith-Waterman alignment of their sequences, as residues within 3 Å @ RMSD:

  | pair (pairs)                        | TM-score, before | TM-score, d0 ≤ 4 Å | most within 3 Å | biweight, now |
  | ----------------------------------- | ---------------- | ------------------ | --------------- | ------------- |
  | PAX6 isoforms (422)                 | 52 @ 2.21        | 156 @ 0.77         | 160 @ 1.66      | 155 @ 0.71    |
  | PAX6 human / zebrafish P26630 (418) | 137 @ 2.00       | 155 @ 0.69         |                 | 156 @ 0.71    |
  | PABPC1 human / mouse (636)          | 144 @ 2.05       | 215 @ 0.94         |                 | 213 @ 0.86    |
  | TP53 human / mouse P02340 (387)     | 235 @ 0.66       | 235 @ 0.42         | 237 @ 0.90      | 235 @ 0.41    |
  | TP53 human / zebrafish P79734 (347) | 222 @ 1.01       | 219 @ 0.94         | 227 @ 1.35      | 222 @ 1.01    |
  | 4AKE / 1AKE (214)                   | 130 @ 1.43       | 128 @ 1.36         | 131 @ 1.55      | 129 @ 1.39    |
  | 4AKE / 1AKE, NMP alone (38)         | 32 @ 1.29        | 32 @ 1.29          |                 | 32 @ 1.28     |
  | 1CLL / 1CFD (144)                   | 35 @ 1.93        | 36 @ 1.99          | 41 @ 1.80       | 37 @ 1.69     |
  | 1OMP / 1ANF (370)                   | 174 @ 2.06       | 225 @ 1.16         | 238 @ 1.73      | 223 @ 1.03    |
  | 1RKM / 2RKM (517)                   | 341 @ 2.04       | 349 @ 1.30         | 370 @ 1.82      | 352 @ 1.37    |

  Counting the pairs within 3 Å, or GDT's four cutoffs, was no better: the count
  trades RMSD for residues at the edge, and GDT-HA drops TP53 zebrafish to 202.
  A capped TM-score loses three residues on TP53 zebrafish and leaves PABPC1
  between its domains once the cap passes 4 Å; the biweight lays both PAX6 and
  PABPC1 on a domain anywhere from 5 to 7 Å of reach. A fixed 6 Å reach was
  looser on short regions (NMP 38 @ 1.60), hence d0 below about 80 pairs. Over
  120 stretches of 30 pairs from these structures one lost more than two
  residues, Src's from pair 201 (26 @ 1.37 to 18 @ 0.99).

- **Two structures on different transcripts pair through an alignment of the
  translations** (`transcriptLift.ts`). Paired by position number, PAX6's
  isoforms read 18% identical, as isoform b's 14 extra residues put the two
  numberings 14 apart from residue 48 on, and human TP53 beside mouse, each on
  its own gene, 9%; both fell to TM-align, PAX6 at TM-score 0.52 and 15.2 Å.
  "The same transcript" means the same translation, read off the alignment's
  transcript row, since that row is what the positions count along: two features
  with one translation share a numbering. Otherwise p2s_mapper's Smith-Waterman
  aligns the two, `isoformAlignment` drops the chance columns between two
  isoforms, and a pair `isLowSimilarity` calls chance pairs nothing. It runs in
  place, not in the RPC worker: 40 ms for 1000 residues against 1000, 135 ms for
  2000, 0.6 s for 4000, once per pair of translations in a run. `superposeOn`
  counts along the first mapped structure loaded, and the outcome's
  `transcriptOf` names it.
- **`superposeOn` restricts the pairs, not the method.** The core fit runs on
  the pairs inside the region; under 30 there, or under 50% identity, the
  structure is placed as with no region and its superposition line names the
  region; no banner notice, which outlived the region it named. On the fixture's
  CA traces, LID (118–160) alone lays its 43 pairs at 0.60 Å where the
  whole-chain core leaves them at 15.2; NMP (30–67) 32 of 38 within 3 Å against
  3; CORE alone differs from the whole-chain core by under 0.1 Å, since that
  core is CORE. The region joins every superposition key by value.
- **The header chip shows a core under half the pairs.** Calmodulin's 37 of 144
  earns "fit on 37 of 144 residues"; adenylate kinase's 129 of 214 does not.
  `view.report` carries `pairs.core` for every fit.
- **Each structure lies on the placed one it pairs the most residues with.** Fit
  to the first only, 1YCR's p53 peptide (17–29) shared nothing with 1TUP's core
  (94–312) and stayed where its file put it; it now lies on the AlphaFold model
  loaded after it (13 pairs, 1.74 Å) and moves with it.
- **A pair fit is gated on identity over the pairs (50%), not on RMSD.** 9BTM
  re-mapped to SHOC2 paired 48 chance residues at 27% identity and put a
  leucine-rich repeat on a GTPase at 10.9 Å; it now stays unmoved. An RMSD
  cutoff would reject 7OW4's peptide, 8 of 8 identical at 4.62 Å because a
  peptide in an MHC groove is not in the model's conformation. 50% sits above
  the best ribosome decoy's 29%.
