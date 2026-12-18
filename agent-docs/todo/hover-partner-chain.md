---
name: hover-partner-chain
description:
  A hover on a complex's partner chain names it but lights nothing on the
  genome; map the partner to its own transcript.
metadata:
  category: ready
  area: hover
  first_move:
    "Find the partner's gene with `findGeneByName` and keep the transcript whose
    translation matches the chain."
  order: 4
---

A hover on the partner chain of a heterodimer names the partner in the readout
(`partnerReadout` in `src/ProteinView/hoverReadout.ts`), and a click on it
offers "Go to GSTM1" in the structure's header row when the file names the gene.
Nothing on the genome lights: only the mapped entity is linked to a transcript,
so the partner has no codon-level position.

Map the partner to its own transcript: find the gene by name, translate its
transcripts, keep the one matching the chain, align it off-thread like the
mapped chain, keep a per-chain link next to today's single one, and route hovers
and clicks on that chain through it. Several days. Most of the cost is the
structure model's one-transcript assumption, shared by alignment, hover,
highlight and the exon and ClinVar colorings. The partner usually sits on
another chromosome, so the hover has to say where rather than light the visible
genome view, or open a second one.

A PDB entry's partner has no gene to find: SIFTS names its UniProt accession and
entry name only, so the lookup needs the accession mapped to a gene first.

Homodimers need nothing: both copies are one entity and already map.
