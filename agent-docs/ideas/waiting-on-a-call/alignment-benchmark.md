---
name: alignment-benchmark
description:
  Measure the aligner and isoform settings against ground truth on thousands of
  entries; today they rest on 23 SIFTS entries, a 72-entry sample and an
  unvalidated 0.8 isoform retention rule.
---

The user asked for this "at some point" (2026-10-19). The aligner lives in
p2s_mapper, so the harness and its results go there. Plan before coding.

- **Settings to sweep:** gap open and extend, substitution matrix,
  `keepSharedStretches`, the 0.8 retention in `isoformAlignment`, and the
  `explainedFraction` chain pick with its cutoff.
- **Ground truth:** SIFTS through RCSB's sequence-coordinates API for
  structures. Isoform pairs need truth independent of the aligner, such as
  UniProt isoform sequences with Ensembl exon structure; say what cannot be
  scored.
- **Corpus:** thousands of entries across accessions and species, stratified by
  fusions, peptides, complexes, tags and NMR. Cache RCSB responses and avoid
  EBI.
- **Scoring:** per residue (right, wrong, unmapped) and per chain pick, with
  wrong mappings reported apart from missing ones, since a wrong residue lights
  the wrong codon.
- If E-values come into it: BLAST charges open plus extend for the first gap
  residue, so open 11 / extend 1 here is BLAST's "10/1" row (λ 0.243, K 0.024).
  The 11/1 row gave E-values 1.3 to 4 times too small (2026-09-12).
