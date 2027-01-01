# Launching a protein view from a URL or from code

The plugin registers a `LaunchView-ProteinView` extension point, which JBrowse
calls for every `ProteinView` entry in a
[session spec](https://jbrowse.org/jb2/docs/urlparams/#session-spec). A spec is
a _resolving_ contract: short-form props like `uniprotId` and `transcriptId`
become a structure URL, a transcript feature and an alignment sequence before
the view exists. To restore a view exactly as it was saved instead, see
[saved sessions](sessions.md).

[Parameters](#parameters) lists every argument, the precedence between `data`,
`url`, `uniprotId` and `pdbId`, and the `feature` shape.

## A structure on its own

```
https://jbrowse.org/code/jb2/main/?config=/ucsc/hg38/config.json&session=spec-{"views":[{"type":"ProteinView","url":"https://alphafold.ebi.ac.uk/files/AF-P04637-F1-model_v6.cif"}]}
```

## A structure connected to the genome

A **connected** view links the structure to a LinearGenomeView: hovering a
variant highlights the matching residue on the structure, and clicking a residue
highlights the codon in the genome. Launching from a gene's context menu makes
that connection for you. A demo link or an embedding app builds the same
connected session declaratively, in one of two ways depending on whether a track
in the genome view already serves the transcript.

### By gene name: `gene`

On a config whose assembly has a text search index over a gene track, a gene
name is the whole spec:

```
https://jbrowse.org/code/jb2/main/?config=/ucsc/hg38/config.json&session=spec-{"views":[{"type":"ProteinView","gene":"TP53"}]}
```

The plugin looks the name up as the genome view's search box does, opens a
genome view on the gene with the track the index found it in, and works out the
rest as the launch dialog's defaults do: the UniProt entry from the gene's
identifiers, the AlphaFold model of that entry, and the isoform that model was
folded from. Where the model matches several isoforms, or there is no model, a
GENCODE track's `MANE_Select` (else `Ensembl_canonical`) transcript leads;
NCBI's RefSeq GFF carries no such tag.

The name is a gene's symbol, id or locus tag (`Rv1908c` opens katG); where two
differ only in case, as a fly's `Dl` and `dl`, the one written is the one
opened. A synonym the index holds, as the jbrowse.org hubs' do, opens a gene
only where it means one: `MLL2` is a synonym of both KMT2D and KMT2B, and
`HLA-H`, a synonym of HFE, is a pseudogene's own symbol, so the launch fails and
names the genes.

Anything else the spec names wins over what the lookup would pick:

- `pdbId`, `uniprotId`, `url` or `structures` choose the structure,
- `transcriptId` chooses the isoform, among the gene's own,
- `connectedView.assembly` chooses the assembly (see
  [`connectedView`](#connectedview) for the order), and `connectedView.loc` and
  `tracks` replace the gene's span and the indexed track; where the name has
  hits on several sequences, as on an alt contig, the gene on the `loc`'s
  sequence wins over the first hit.

A `feature` or `userProvidedTranscriptSequence` on the launch spells the
transcript out, and the gene is then not looked up at all, since the model,
translation and genome view the lookup picks all follow the transcript it finds.
Name the structure and a `connectedView` beside them, as the
[explicit form](#explicit-form-url--feature--userprovidedtranscriptsequence)
does. The launch warns that the `gene` was not looked up and names whichever of
`feature` and a genome view it still lacks.

```
https://jbrowse.org/code/jb2/main/?config=/ucsc/hg38/config.json&session=spec-{"views":[{"type":"ProteinView","gene":"TP53","pdbId":"1TUP","initialResidues":{"start":248,"end":248}}]}
```

The launch fails with an on-screen error when the name has no search hit, when
two reviewed UniProt entries answer to the gene, or when AlphaFold DB has no
model for its entry; name a `uniprotId` or `pdbId` to settle the last two.

### Opening on a variant: `variant`

A launch can name a variant instead of a residue, and the plugin works out which
residue it changes:

```
https://jbrowse.org/code/jb2/main/?config=/ucsc/hg38/config.json&session=spec-{"views":[{"type":"ProteinView","gene":"TP53","pdbId":"1TUP","variant":"chr17:7674220 C>T"}]}
```

`chr17:7674220 C>T` is ClinVar's NC_000017.11:g.7674220C>T, TP53 c.743G>A. TP53
is on the minus strand, so the plugin complements the bases, finds the second
base of codon 248 (CGG to CAG), and:

- highlights the base on the genome view, labelled `R248Q`,
- draws residue 248 on 1TUP as a sphere labelled `Arg248`, 1TUP's own residue
  there (its chain is numbered from 94, which the alignment takes care of),
- selects that residue, as `initialTranscriptResidues: { start: 248, end: 248 }`
  would, so the camera frames it.

The variant works with every form below as well as `gene`, and with
`structures`, where each structure places it on its own transcript, the entry's
`feature` or the launch's, so an isoform selects its own residue (R248 is
residue 116 of TP53's Δ133 isoform). It selects in each structure that names no
selection of its own and whose transcript holds the codon. A position alone
(`chr17:7674220`) highlights and selects the residue and labels it `R248`. A
base outside the coding sequence, or a reference base the genome does not have,
fails the launch with an on-screen error; [launch parameters](#variant) lists
the rules.

### Short form: `uniprotId` / `pdbId` + `transcriptId`

If the connected genome view serves a gene track that contains the transcript,
this is all you need — the plugin resolves the structure, the feature, and the
alignment sequence for you:

```js
const session = `spec-${JSON.stringify({
  views: [
    {
      type: 'ProteinView',
      uniprotId: 'P04637',
      transcriptId: 'NM_000546.6', // resolved from a track at `loc` below
      connectedView: {
        assembly: 'hg38',
        loc: 'chr17:7,668,421-7,687,550',
        tracks: ['hg38-ncbiRefSeqCurated', 'hg38-clinvarMain'],
      },
    },
  ],
})}`
const url = `https://your-jbrowse/?config=/config.json&session=${encodeURIComponent(session)}`
```

A ready-to-open URL against the public hg38 instance:

```
https://jbrowse.org/code/jb2/main/?config=/ucsc/hg38/config.json&session=spec-{"views":[{"type":"ProteinView","uniprotId":"P04637","transcriptId":"NM_000546.6","connectedView":{"assembly":"hg38","loc":"chr17:7,668,421-7,687,550","tracks":["hg38-ncbiRefSeqCurated","hg38-clinvarMain"]}}]}
```

To open an **experimental** structure instead of an AlphaFold model, swap
`uniprotId` for `pdbId`:

```
https://jbrowse.org/code/jb2/main/?config=/ucsc/hg38/config.json&session=spec-{"views":[{"type":"ProteinView","pdbId":"1TUP","transcriptId":"NM_000546.6","connectedView":{"assembly":"hg38","loc":"chr17:7,668,421-7,687,550","tracks":["hg38-ncbiRefSeqCurated","hg38-clinvarMain"]}}]}
```

1TUP is p53's core domain bound to DNA: entities [0] and [1] are the DNA strands
and the protein is entity [2], so it exercises `chooseMappedEntity`, and its
chain starts at UniProt residue 94, so it exercises the SIFTS offset that places
the UniProt feature tracks. [demos.md](demos.md) collects more structures like
it, and [harness/](../harness/) runs the mapping on them in isolation.

`transcriptId` works with a plain `url` too, which is how a link opens a
structure you predicted yourself, and with `datasetId`, which opens the one a
dataset in the site's config lists for the transcript: see
[your own structures](#your-own-predicted-structures).

Given `transcriptId`, the plugin:

- derives the structure URL from `uniprotId` (whichever model AlphaFold DB's
  prediction API names for the transcript) or `pdbId` (`<pdbId>.cif` from RCSB),
  unless `url` is given,
- fetches features at `loc` from the feature tracks among the `connectedView`
  `tracks` and picks the first transcript whose name, ID or `transcript_id`
  matches `transcriptId` (trailing version optional, so `NM_000546` matches
  `NM_000546.6`; `transcript_id` is how an Ensembl GFF3 spells the ID without
  its `transcript:` prefix). A transcript whose id is `transcriptId` as written
  wins over another version of it, so TAIR's `AT1G01020.2` is not answered by
  `AT1G01020.1`. The accession of its protein matches too: a bacterial or viral
  gene has no transcript record, and one that codes for several proteins, as
  SARS-CoV-2's ORF1ab does, lists each by its own, so `YP_009724389` names the
  polyprotein read through the ribosomal slip and `YP_009725295` the shorter one
  that stops before it,
- translates that transcript's CDS against the connected assembly to build the
  alignment sequence.

If any step fails (no structure for that id, transcript not found at that locus,
transcript has no CDS, or it can't be translated), the plugin aborts the launch
with an on-screen error rather than leaving a half-wired structure, so a typo in
`transcriptId` is visible, not silent.

A `feature` or `userProvidedTranscriptSequence` on the launch is the transcript
itself, and `transcriptId` is then not looked up.

> The matched transcript must be present in one of the feature tracks at `loc`.
> If it isn't (a custom isoform, or a track that isn't loaded), use the explicit
> form.

### Explicit form: `url` + `feature` + `userProvidedTranscriptSequence`

Spell out the inputs the genome↔protein mapping needs. Use this for hand-crafted
links where no loaded track holds the transcript, or when an embedding app
already holds the data. A `feature` written without its
`userProvidedTranscriptSequence` is translated on the assembly of its
structure's `connectedViewId`, else the launch's; one that cannot be, as where
the session holds several assemblies and nothing names one, opens unmapped with
a warning:

```js
const session = `spec-${JSON.stringify({
  views: [
    {
      type: 'ProteinView',
      url: 'https://alphafold.ebi.ac.uk/files/AF-P04637-F1-model_v6.cif',
      // the transcript's translation, aligned to the structure's sequence;
      // left out, the launch translates `feature`
      userProvidedTranscriptSequence: 'MEEPQSDPSVEPPLSQETFSDLWKLLPENN...',
      feature: transcriptFeature, // see "Feature shape" below
      connectedView: {
        assembly: 'hg38',
        loc: 'chr17:7,668,421-7,687,550',
        tracks: ['hg38-ncbiRefSeqCurated', 'hg38-clinvarMain'],
      },
    },
  ],
})}`
```

`connectedView` takes a LinearGenomeView's `loc`, `assembly` and `tracks`,
written flat; [launch parameters](#connectedview) has the details.

### Several structures in one launch

`structures` opens one view holding several structures, superposed and each
mapped to the same transcript — what the view's **Add structure...** dialog
builds by hand, and what the launch dialog opens when several rows of its
structure list are checked (a dataset's structure, else the AlphaFold model,
first, so the rest are placed on it; a short fragment opens on its own). Each
entry takes `url`, `data`, `uniprotId`, `pdbId` or `datasetId`, and may carry
its own `initialTranscriptResidues`, `initialResidues` or `initialSelection`, a
`mappedEntityId`, a `pairwiseAlignment`, `show`, and a `feature` and
`userProvidedTranscriptSequence` of its own where the launch-wide ones do not
apply. Those same keys written on the launch are the one-structure shorthand;
beside `structures` a source or a selection written there applies to no
structure, and the launch says so in a warning and opens the rest.
[Launch parameters](#structures) lists what the launch reports, and
[residue numbering](how-it-works.md#residue-numbering-from-a-papers-r248-to-a-codon)
covers how a residue number in a spec becomes a position in the file.

```
https://jbrowse.org/code/jb2/main/?config=/ucsc/hg38/config.json&session=spec-{"views":[{"type":"ProteinView","structures":[{"uniprotId":"P04637"},{"pdbId":"1TUP"}],"transcriptId":"NM_000546.6","connectedView":{"assembly":"hg38","loc":"chr17:7,668,421-7,687,550","tracks":["hg38-ncbiRefSeqCurated","hg38-clinvarMain"]}}]}
```

Each structure is superposed by one copy of the chain its transcript maps to:
the first copy drawn, the one its highlight labels sit on. A binding partner,
the second copy of a homodimer and a DNA strand take no part in the fit, so the
gene's own chain lands on the gene's own chain.

The fit runs on pairs of residues. Two structures mapped to the same transcript
pair the residues aligned to the same transcript position. Two mapped to
different transcripts, as two isoforms or a gene in two species are when each
entry carries its own `feature` and `userProvidedTranscriptSequence`, pair the
residues an alignment of the two translations pairs, and pair none when the
translations are too unlike to be homologs. The first structure stays put, and
each other lies on the structure already placed that it pairs the most residues
with, so a peptide outside the first structure's span lies on a full-length
model loaded after it.

Two chains with at least 30 pairs, half of them the same amino acid, lie on the
rigid core of those pairs: the largest part that keeps its shape. A hinge-moving
protein lays one domain residue on residue, two domains on a flexible linker lie
on one of them rather than between the two, and a disordered tail does not drag
the fit. The structure's row in the header carries a chip, **fit on 37 of 144
residues**, when under half of the pairs lie within 3 Å. Any other chain is
placed by TM-align, unless the shorter of the two chains has fewer than 30
traced residues or TM-align scores the pair under 0.5 (normalised by the shorter
chain). Then the structure is fit on all its pairs, or left where its file puts
it when there are fewer than five of those or under half of them are the same
amino acid, and its row carries a chip saying which, with the numbers in its
tooltip. Mol\*'s log has one line per structure either way. A structure with no
transcript is aligned whole, and picking another chain in a row's chain picker
superposes that structure again by the new chain.

`superposeOn` fits the same protein's chains on chosen transcript residues
instead of the core the view finds, such as one domain of a protein whose
domains move; here p53's DNA-binding domain, 94–292:

```
https://jbrowse.org/code/jb2/main/?config=/ucsc/hg38/config.json&session=spec-{"views":[{"type":"ProteinView","structures":[{"uniprotId":"P04637"},{"pdbId":"1TUP"}],"superposeOn":{"transcriptResidues":{"start":94,"end":292}},"transcriptId":"NM_000546.6","connectedView":{"assembly":"hg38","loc":"chr17:7,668,421-7,687,550"}}]}
```

Where the structures map to different transcripts, the residues are counted
along the first structure's. A structure with fewer than 30 pairs inside the
region is placed as without it, its superposition line naming the region, and
one no transcript maps is placed by TM-align either way
([figures](sessions.md#view-properties) has the rest).

## Your own predicted structures

The plugin looks up AlphaFold DB and the PDB by default, but it maps any protein
structure to the genome the same way: it translates the transcript, aligns that
translation to the structure's own sequence, and links residues to codons
through the alignment. A model you folded yourself — with ColabFold, AlphaFold
3, Boltz, ESMFold or anything else that writes PDB or mmCIF — opens exactly like
an AlphaFold DB model. The routes below differ in who does the clicking: a
dataset in the config offers a whole genome's worth from the right-click dialog,
a file or URL opens one model by hand, and a link opens one from a page.

### For a whole genome: a dataset in the config

A site that folded every protein in its genome lists them once, in a mapping
file, and names that file under `protein3d.datasets` in its `config.json`:

```json
{
  "protein3d": {
    "datasets": [
      {
        "datasetId": "colabfold",
        "name": "Our ColabFold models",
        "description": "ColabFold 1.5, every protein-coding transcript",
        "mappingLocation": { "uri": "folds/mapping.tsv.gz" }
      }
    ]
  }
}
```

The mapping file is tab-separated, one structure per line: an id, the
structure's url, and optionally its UniProt accession and a label.

```
#transcript_id	url	uniprot	label
ENST00000369535.5	NRAS.pdb	P01111	NRAS rank 1
ENST00000311936.8	KRAS.cif	P01116	KRAS-4B rank 1
```

[example_data/folds](../example_data/folds/) holds this file and its two
structures. A line starting with `#` is a comment. A relative url is read
against the mapping file's own, so the file and the structures can sit side by
side wherever they are hosted, and `mappingLocation` itself is relative to the
config. The file may be gzipped. The browser fetches the mapping and every
structure, so the server has to send `Access-Control-Allow-Origin`, as for any
URL below.

Right-click a gene and choose **Launch › Protein view...**: the **Structures
for** list then leads with the dataset's structures for that gene, each with the
dataset's name beside it, and checks the first. A structure is offered when its
id is one of a coding transcript's — its `name`, `ID`, `transcript_id`, or its
protein's `protein_id` — or else the gene's own name or id, so a set keyed by
gene symbol serves every isoform. Ensembl's `transcript:` and `gene:` and NCBI's
`rna-` and `gene-` prefixes are ignored on both sides, and so is a version
written on only one side: `ENST00000369535` finds `ENST00000369535.5`, but
TAIR's `AT1G01010.2` does not find `AT1G01010.1`. The right-clicked isoform's
structures come first, then those of the isoform the annotation flags
(`MANE_Select`, `Ensembl_canonical`), then the rest. Several lines under one id
are several rows, such as a run's ranked models.

The dataset's structure is checked by default rather than the AlphaFold model,
for two reasons. It was folded from the transcript its line names, so the launch
maps it through that transcript straight away, with no ranking of isoforms; and
a site with its own folds is often a genome AlphaFold DB has no model for at
all. The dataset's rows need no UniProt accession, so they are offered for a
gene the UniProt lookup cannot place. Check AlphaFold DB's model or a PDB entry
beside it and they open superposed onto the site's, mapped to the same
transcript. The UniProt accession on a line goes with the structure as its
`uniprotId`, which supplies the UniProt feature tracks: give one only for a
full-length model of the canonical sequence numbered from 1, as
[below](#what-carries-over-from-alphafold-db-and-what-does-not) explains.

A mapping file that fails to load leaves one line in the list naming the
dataset, and every other source is listed as usual.

**How big a file can be.** The plugin reads the whole mapping once a page, on
the first dialog that needs it, and reads each line's id and nothing else until
a gene asks for it, so there is no index file to build. Measured 2026-11-05 on a
genome's worth of ColabFold paths, 60,000 lines and 7.3 MB (729 kB gzipped):
served to hosted JBrowse from local disk, the site's row appeared 0.53–0.67 s
after **Protein view...** was clicked, against 0.53–0.56 s for a two-line file,
and Node inflated and indexed the file in well under half a second. What grows
with the set is the one download, which every dataset in the config makes on the
first dialog of a page whichever gene was clicked.

A session spec opens a dataset's structure too, by `datasetId` beside a
`transcriptId` or a `gene`; see [launch parameters](#datasetid).

### From the gene: the "Your file or URL" tab

1. Right-click a gene or transcript and choose **Launch › Protein view...**.
2. Open the **Your file or URL** tab and either pick a local file or paste a
   URL.
3. Choose the transcript to map. The dialog reads the structure's sequence and
   ranks the gene's isoforms against it, and flags a sequence that differs from
   the translation. A small difference is fine — the alignment absorbs it.
4. **Launch**.

A picked file travels with the session: the plugin stores its text inline, so a
saved or shared session reopens it without the original file, at the cost of a
larger session. The tab shows the picked file's size and warns past 20 MB of
text. A URL keeps the session small but has to stay reachable.

Local files may be `.pdb`, `.cif`, `.mmcif` or `.ent`, optionally gzipped. The
plugin reads the format from the content rather than the file name (a first line
starting with `data_` is mmCIF), so a misnamed file still opens.

### From a link: a session spec per gene

A page that links to your models, rather than a config you control, generates a
link per gene. A session spec with a `url` and a `transcriptId` opens your model
connected to the genome, resolving the transcript from a gene track the same way
the AlphaFold short form does:

```js
function linkFor({ modelUrl, transcriptId, loc }) {
  const spec = {
    views: [
      {
        type: 'ProteinView',
        url: modelUrl,
        transcriptId,
        connectedView: {
          assembly: 'hg38',
          loc,
          tracks: ['hg38-ncbiRefSeqCurated'],
        },
      },
    ],
  }
  return `https://jbrowse.org/code/jb2/main/?config=/ucsc/hg38/config.json&session=spec-${encodeURIComponent(JSON.stringify(spec))}`
}

linkFor({
  modelUrl: 'https://example.org/folds/TP53_model_0.cif',
  transcriptId: 'NM_000546.6',
  loc: 'chr17:7,668,421-7,687,550',
})
```

The browser fetches `modelUrl` itself, so the server hosting it has to send
`Access-Control-Allow-Origin` (GitHub Pages, S3 with a CORS rule and most object
stores can) and serve over https when JBrowse does. A URL may also point at
BinaryCIF (`.bcif`).

Swap `transcriptId` and the track for an explicit `feature` and
`userProvidedTranscriptSequence` when the transcript is not in any track, such
as a novel isoform you folded from your own annotation.
[Launch parameters](#parameters) lists every argument and the feature shape.

#### Comparing your model with AlphaFold DB or the PDB

`structures` opens several structures in one view, superposed and each mapped to
the same transcript, so a prediction sits directly on the reference model or the
crystal structure:

```js
{
  type: 'ProteinView',
  structures: [
    { url: 'https://example.org/folds/TP53_model_0.cif' },
    { uniprotId: 'P04637' }, // the AlphaFold DB model
    { pdbId: '1TUP' },
  ],
  transcriptId: 'NM_000546.6',
  connectedView: { assembly: 'hg38', loc: 'chr17:7,668,421-7,687,550', tracks: ['hg38-ncbiRefSeqCurated'] },
}
```

In the running view, **Add structure...** does the same by hand. The fit uses
only the chain each structure maps to the transcript, on the rigid core of its
transcript-matched residues, and a chip on its header row says when that core is
under half of them; see
[several structures in one launch](#several-structures-in-one-launch).

### What carries over from AlphaFold DB, and what does not

**Confidence.** The plugin reads each residue's B-factor as pLDDT, draws it as
the confidence track, and offers **Color by** pLDDT confidence, for any
structure that does not declare itself experimental. mmCIF declares that in
`_exptl.method`; PDB-format files carry no such field, so their B-factors always
count as confidence. Predictors that write pLDDT into the B-factor column on
AlphaFold's 0–100 scale get a correct track for free. If yours writes 0–1, or
the file holds real B-factors from refinement, the track and the colors will
mislead — rescale the column or leave that coloring alone.

**UniProt feature tracks.** Domains, sites and variants need a UniProt
accession, which the file name of your model does not carry. A ModelCIF that
names each entity's UniProt entry in `ma_target_ref_db_details`, as every
AlphaFold DB file does, supplies it chain by chain with nothing added. Otherwise
add `uniprotId` beside `url` to supply it, but only for a full-length model of
the canonical UniProt sequence numbered from 1:
[UniProt feature tracks](how-it-works.md#your-own-models) explains why. The
genome mapping does not depend on this — it comes from the alignment either way.

**Complexes.** A multi-chain prediction, such as an AlphaFold 3 or Boltz
complex, maps the transcript to the protein chain with the highest identity over
the shorter sequence, and never to a DNA or RNA chain. When two chains are
copies or paralogs and the wrong one wins, the chain picker on the structure's
header row overrides it, and a spec can do the same with `mappedEntityId`.

**Several models.** A prediction run usually writes each ranked model to its own
file; list the ones you want in `structures`. A single file with several `MODEL`
records opens as an ensemble, every model colored and highlighted together.

**Residue numbers.** The ruler and hover label show the file's own residue
numbers (`auth_seq_id`). A predictor numbering from 1 over the whole sequence
matches UniProt; one that folded a fragment starts wherever it chose.
[Residue numbering](how-it-works.md#residue-numbering-from-a-papers-r248-to-a-codon)
explains how a spec's `initialResidues` and `initialTranscriptResidues` behave
on such a file.

## The 1D protein view: `ProteinAnnotationView`

The launch dialog's **Launch 1D protein annotation view**, under the arrow
beside **Launch**, opens a UniProt entry as a linear view, with its domains,
ClinVar's missense calls on the transcript, AlphaFold confidence and, for a
human entry, AlphaMissense scores as tracks. A `ProteinAnnotationView` spec
entry opens the same view, registered as the `LaunchView-ProteinAnnotationView`
extension point (the view itself is a LinearGenomeView on a temporary assembly
of the entry). It arrived in 1.6.0.

`uniprotId` names the entry, and an isoform accession such as `P04637-7` opens
its entry, since UniProt publishes features for the entry only. The transcript
linkage is spelled the way a ProteinView spec spells it: `gene`, or
`transcriptId` with a `connectedView`, each optionally pinned to an existing
genome view with `connectedViewId`. A `gene` alone also finds the entry. Without
`gene` or `transcriptId` the view opens unlinked.

```
https://jbrowse.org/code/jb2/main/?config=/ucsc/hg38/config.json&session=spec-{"views":[{"type":"ProteinAnnotationView","uniprotId":"P04637","transcriptId":"ENST00000504937.5","connectedView":{"assembly":"hg38","loc":"chr17:7,668,421-7,687,550","tracks":["hg38-gencodeComp","hg38-clinvarMain"]}}]}
```

That link opens TP53's Δ133 isoform against P04637. The view aligns the
transcript to the entry when it opens, so a hover on the isoform's codon for
R248 lights the entry's residue 248, not residue 116, and a codon the two do not
share lights nothing. The launch opens every track, since the track selector
cannot reopen one on a temporary assembly.

A spec's `displayName` goes to the first view the launch creates, which is the
genome view when the launch opens one. Leave it out to keep the 1D view's own
name, which joins the entry, gene and transcript.

## From code

The same arguments go to the extension point directly:

```typescript
await pluginManager.evaluateAsyncExtensionPointStrict(
  'LaunchView-ProteinView',
  {
    session,
    uniprotId: 'P04637',
    transcriptId: 'NM_000546.6',
    connectedView: {
      assembly: 'hg38',
      loc: 'chr17:7,668,421-7,687,550',
      tracks: ['hg38-ncbiRefSeqCurated', 'hg38-clinvarMain'],
    },
  },
)
```

The launch is async and throws on failure, after removing a `connectedView` it
created. The strict variant passes that error to the caller, as a session spec
and `jb.addView` do; `evaluateAsyncExtensionPoint` only logs it.

`pnpm test:docs` opens the standalone and connected specs above in a headless
browser, and the `Daily` workflow runs it, so a dead AlphaFold URL or a broken
launch path shows up as a failed nightly.

## Parameters

Every argument the `LaunchView-ProteinView` extension point takes, in a session
spec entry or from code.

### Arguments

| Parameter                        | Required | Description                                                                                                                                                                                                                                                   |
| -------------------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `url`                            | Yes\*    | Structure file URL (PDB or mmCIF)                                                                                                                                                                                                                             |
| `data`                           | Yes\*    | The structure file's text, inline, for a structure no url serves                                                                                                                                                                                              |
| `fileName`                       | No       | The name that labels a structure given as `data`                                                                                                                                                                                                              |
| `uniprotId`                      | Yes\*    | UniProt accession: the AlphaFold model, or beside `url` the UniProt tracks' entry                                                                                                                                                                             |
| `alphaFoldComplexId`             | Yes\*    | AlphaFold DB complex model id, `AF-0000000066211449`; see [below](#complexes)                                                                                                                                                                                 |
| `pdbId`                          | Yes\*    | RCSB entry id; derives the mmCIF `url`                                                                                                                                                                                                                        |
| `structures`                     | Yes\*    | Several structures in one view; see [below](#structures)                                                                                                                                                                                                      |
| `gene`                           | Yes\*    | Gene name, found through the assembly's text search index; enough on its own                                                                                                                                                                                  |
| `datasetId`                      | Yes\*    | A dataset of the config's `protein3d.datasets`; see [below](#datasetid)                                                                                                                                                                                       |
| `transcriptId`                   | No       | Transcript id/name to resolve from `connectedView` (required with the short form)                                                                                                                                                                             |
| `userProvidedTranscriptSequence` | No       | Protein sequence for alignment; absent, the transcript's translation                                                                                                                                                                                          |
| `feature`                        | No       | Genomic feature for cross-linking                                                                                                                                                                                                                             |
| `connectedViewId`                | No       | ID of an existing connected LinearGenomeView                                                                                                                                                                                                                  |
| `connectedView`                  | No       | LinearGenomeView settings (`loc`/`assembly`/`tracks`) to create and connect one                                                                                                                                                                               |
| `alignmentAlgorithm`             | No       | 'smith_waterman' (default) or 'needleman_wunsch'; unknown values fall back                                                                                                                                                                                    |
| `encoding`                       | No       | The color channel, such as `{ "color": { "field": "alphaMissense" } }`; see [below](#encoding-and-transform)                                                                                                                                                  |
| `transform`                      | No       | `lookup` steps that join a genome track or session values onto the residues; see [below](#encoding-and-transform)                                                                                                                                             |
| `displayName`                    | No       | View name; defaults to the transcript and structure labels                                                                                                                                                                                                    |
| `id`                             | No       | The view's id, which a session spec pins so another view can name it                                                                                                                                                                                          |
| `height`                         | No       | View height in pixels (default: 650)                                                                                                                                                                                                                          |
| `showControls`                   | No       | Show Mol\* controls panel                                                                                                                                                                                                                                     |
| `showHighlight`                  | No       | Mark the aligned residues on the structure and in the alignment panel †                                                                                                                                                                                       |
| `showAlignment`                  | No       | Show the pairwise alignment panel (default: true)                                                                                                                                                                                                             |
| `showProteinTracks`              | No       | Show the feature tracks (default: true) ‡                                                                                                                                                                                                                     |
| `compactTracks`                  | No       | Draw the feature tracks at reduced height (default: true) ‡                                                                                                                                                                                                   |
| `trackHeight`                    | No       | Height in px of one feature-track row, 2 to 40, overriding `compactTracks` ‡                                                                                                                                                                                  |
| `showAllFeatureTracks`           | No       | Also draw the minor UniProt types and the hydrophobicity track ‡                                                                                                                                                                                              |
| `autoScrollAlignment`            | No       | Scroll the alignment to the hovered residue ‡                                                                                                                                                                                                                 |
| `alignmentZoom`                  | No       | `residues` (default) draws a letter per column and scrolls; `fit` fits the whole alignment to the panel's width ‡                                                                                                                                             |
| `zoomToBaseLevel`                | No       | Zoom to base level on click (default: true)                                                                                                                                                                                                                   |
| `sideBySide`                     | No       | Place a `connectedView` this launch creates beside the protein view                                                                                                                                                                                           |
| `variant`                        | No       | A base or change, `chr17:7674220 C>T`, labelled and selected; see [below](#variant)                                                                                                                                                                           |
| `initialTranscriptResidues`      | No       | `{ start, end }` or an array of them: 1-based transcript residues lit on load                                                                                                                                                                                 |
| `initialResidues`                | No       | The same by author residue numbers, the way a paper cites a site (R248 → 248)                                                                                                                                                                                 |
| `initialSelection`               | No       | The same as 0-based half-open position ranges, for callers that already have them                                                                                                                                                                             |
| `mappedEntityId`                 | No       | mmCIF entity id the transcript maps to; chosen by alignment when absent                                                                                                                                                                                       |
| `pairwiseAlignment`              | No       | `{ consensus, alns: [{ id, seq }, { id, seq }] }`, transcript row first, used as given                                                                                                                                                                        |
| `alignmentImported`              | No       | Whether `pairwiseAlignment` is used exactly as given; true when one is present                                                                                                                                                                                |
| `show`                           | No       | `false` leaves the structure out of the 3D canvas; it stays mapped and superposed.                                                                                                                                                                            |
| `assembly`                       | No       | Assembly id to build (default: the first), or `deposited` for every chain in the file                                                                                                                                                                         |
| `chains`                         | No       | Author chain ids to draw, such as `["B"]`, stored as a `chain` predicate of `filter`; see [sessions](sessions.md#structure-properties)                                                                                                                        |
| `filter`                         | No       | Which residues to draw, as field predicates; see [sessions](sessions.md#structure-properties)                                                                                                                                                                 |
| `camera`                         | No       | A fixed camera, `{ position, target, up }`; see [figures](sessions.md#figures)                                                                                                                                                                                |
| `surface`                        | No       | A translucent molecular surface, `{ show, encoding: { opacity: { value } } }`; see [figures](sessions.md#figures)                                                                                                                                             |
| `marks`                          | No       | Sites, or the residues a `filter` passes, drawn as spheres, sticks, a cartoon or text, with `encoding` color, size (a unitless multiple of the default thickness; the host's size is px) and text, the color's key `name`; see [figures](sessions.md#figures) |
| `distances`                      | No       | Dashed distances between two sites, with `encoding` color and strokeWidth (a unitless multiple of the default line; the host's strokeWidth is px), such as `[{ "a": "A:46", "b": "A:80" }]`                                                                   |
| `silhouettes`                    | No       | Outlines around every object, `{ show }`                                                                                                                                                                                                                      |
| `occlusion`                      | No       | Ambient occlusion, `{ show }`                                                                                                                                                                                                                                 |
| `superposeOn`                    | No       | `{ "transcriptResidues": { start, end } }` or a list of ranges: 1-based residues of the transcript, the first structure's where they differ, that every same-protein superposition is fit on, such as one domain; see [figures](sessions.md#view-properties)  |

\* Provide `gene` alone, a structure (`url`, `data`, `uniprotId`,
`alphaFoldComplexId`, `pdbId`, `datasetId` or `structures`), or both. `gene`
finds the transcript, the AlphaFold model and the genome view itself, and takes
any of the others as an override. Without `gene`, `transcriptId` and a
`connectedView` link the structure to the genome.

A mark's `encoding.size.value` and a distance's `encoding.strokeWidth.value` are
unitless multiples of the default thickness, so 0.5 draws half as thick; in a
host display the same channels are px. A size or strokeWidth that is not above 0
and at most 10, an encoding channel or member the view does not read, or a mark
site that does not parse is refused with the reason.

The launch warns about a key it does not take (`ignored unknown key(s): hieght`)
and a setting of the wrong type (`` `height` is not a number ``), drops it, and
opens the rest. A `camera` or `surface` the view would refuse is dropped the
same way, with the view's reason
(`` `camera` was ignored: camera.radius is a positive number, not 0 ``). A
session spec's `id`, which pins the view's id, passes through.

### Which source a structure opens

A structure naming more than one source opens the first of these it has, and
says nothing about the rest:

1. `data`, read as given; a `url` beside `data` is not fetched.
2. `url`.
3. `alphaFoldComplexId`: the file AlphaFold DB's prediction API names for the
   complex.
4. `uniprotId`: the accession's own model, as AlphaFold DB's prediction API
   names it: `P04637` the canonical model, `P04637-4` the isoform's. An
   accession AlphaFold DB folded as isoforms alone (dystrophin, past the length
   cap) opens the isoform model folded from exactly the transcript's
   translation, else the longest. A `uniprotId` written on the launch beside
   `gene`, with no `structures`, is instead the entry the gene lookup picks the
   transcript's model from, so it opens the isoform model an isoform transcript
   was folded from.
5. `pdbId`: `<pdbId>.cif` from RCSB.

A `structures: [...]` session snapshot follows the same order, since both go
through `resolveStructureUrl` and then the structure loader.

`uniprotId` beside a `url` names the entry the UniProt feature tracks come from,
unless the `url` is in the PDB archive (RCSB or PDBe). For such a `url`, SIFTS
names the UniProt entry and sets the residue numbering, and a `uniprotId` beside
it changes neither. A `uniprotId` beside a `pdbId` is different: it ranks above
`pdbId` in the list above, so the structure opens as the AlphaFold model and the
`pdbId` is not fetched. Give the `pdbId` alone to open the PDB entry with its
SIFTS mapping. See
[residue numbering](how-it-works.md#residue-numbering-from-a-papers-r248-to-a-codon).

### Complexes

AlphaFold DB has predicted homomers and complexes of two proteins for many human
proteins; the launch dialog lists them under "with another protein", after the
experimental complexes, with each partner and its ipTM and pLDDT. A spec opens
one by its model id, or by its file url
(`https://alphafold.ebi.ac.uk/files/AF-0000000066211449-model_v1.cif`):

```json
{
  "type": "ProteinView",
  "alphaFoldComplexId": "AF-0000000066211449",
  "transcriptId": "NM_000454.5",
  "connectedView": {
    "assembly": "hg38",
    "loc": "chr21:31,659,666-31,668,931",
    "tracks": ["hg38-ncbiRefSeqCurated"]
  }
}
```

The file name of a complex names no protein, so the UniProt entry of each chain
comes from the file itself, ModelCIF's `ma_target_ref_db_details`, which every
AlphaFold DB model carries. The UniProt tracks and AlphaMissense follow the
chain the transcript maps to, so picking a heterodimer's partner chain in the
chain picker shows the partner's features, and a `uniprotId` beside a complex
changes nothing. The structure is labelled by its proteins,
`AlphaFold complex SOD1 ×2` or `AlphaFold complex GSTP1 + GSTM1`, once the file
has loaded.

Only the transcript's chain maps to the genome. A heterodimer's partner chain
stays grey under AlphaMissense and the other per-residue colors, and hovering it
lights nothing on the genome.

### `encoding` and `transform`

The view's color is the channel a JBrowse track display takes,
`encoding: { color }`, applied to every structure: a `field` that names what
colors a residue, a `scale` that turns its values into colors, and a `legend`.
`field` is one of the entries of the view's **Color by** menu:

| `field`                  | Colors by                                          |
| ------------------------ | -------------------------------------------------- |
| unset (`{}`)             | Mol\*'s default, by element and chain              |
| `plddt`                  | AlphaFold's pLDDT confidence                       |
| `chain`                  | Chain                                              |
| `structure`              | Which structure of the view a residue belongs to   |
| `secondaryStructure`     | Secondary structure                                |
| `hydrophobicity`         | Kyte-Doolittle hydropathy                          |
| `residueName`            | Residue type                                       |
| `bFactor`                | B-factor, or a model's uncertainty                 |
| `moleculeType`           | Molecule type                                      |
| `mappedChain`            | The chain the transcript maps to, the rest grey    |
| `alphaMissense`          | Mean AlphaMissense pathogenicity, a lookup (below) |
| `clinvarPathogenicCount` | ClinVar's pathogenic substitutions, a lookup       |
| `uniprotVariantCount`    | UniProt's natural variants per residue, a lookup   |
| `alignmentDomain`        | The domains a connected MSA view draws, a lookup   |
| `exon`                   | The exon of the transcript a residue's codon is in |

or `residue`, the author residue number, which the menu does not list and which
paints N to C through a linear scale over the polymers' numbers, or `position`,
the 1-based position on the transcript's protein a `values` lookup keys on,
which paints the residues the alignment places N to C by the transcript's
numbering, or the name of a column a `transform` step made. `transform` is a
list of `lookup` steps, this plugin's own, that join a genome track's features
under each codon, ClinVar's, AlphaMissense's or UniProt's records, or values the
session gives per residue, onto the structure's residues;
[per-residue values](per-residue-values.md) is the reference, with the
highlighter idiom and worked examples. Several steps may feed one view. These
fields and columns are one residue table: a structure's `filter` reads the same
values, except `structure`, which only the color reads.

Each field has a scale of its own, and a `scale` and `legend` written on the
color override it, `scale.names` naming its levels or intervals, as they do on a
JBrowse display:

```json
{
  "encoding": {
    "color": {
      "field": "alphaMissense",
      "scale": { "range": ["#1a9850", "#ffffbf", "#d73027"] }
    }
  }
}
```

- `plddt`, `clinvarPathogenicCount`, `uniprotVariantCount`: a threshold scale.
  `domain` is the cuts, `range` one color more than cuts, a ramp `scheme` the
  intervals `range` leaves out, and `names` the intervals.
- `hydrophobicity`, `alphaMissense`, `bFactor`, `residue`, `position`: a linear
  scale. `range`, `scheme`, `domainMin`, `domainMax`, `domainMid` and `names`
  (the two ends) override it.
- `chain`, `structure`, `exon`, `residueName`, `secondaryStructure`,
  `moleculeType`, `mappedChain`, `alignmentDomain`: an ordinal scale, the
  alignment's own colors for `alignmentDomain`. `domain` lists the values to
  key, `range` colors them, `names` names them, and `unknown` colors the rest in
  one "Other" row. `scheme` names a categorical scheme (`tableau10`,
  `tableau20`, `category10`, `set1`, `set2`, `dark2`, `okabeito`, `tolbright`,
  `tolmuted`) whose colors the values take, or a ramp sampled once per `domain`
  value.
- A written `scheme` with no `range` takes the place of a field's own colors,
  such as `residueName`'s or `plddt`'s bands.
- `legend.title` retitles the key, and `legend.invalid` names its no-value row,
  the residues `scale.invalid` colors.

A member the color channel does not take (it reads `field`, `value`, `scale` and
`legend`, so `scheme`, `title` or `aggregate` beside them is refused), a member
a `scale` or `legend` does not take, and an `encoding` channel other than
`color`, are refused with a message naming them; the host's softer rules show as
notices in the view's banner.

`alphaMissense` and `clinvarPathogenicCount` color by variant effect and
`uniprotVariantCount` by how many variants UniProt lists, one value per residue.
Each names a lookup of a
[named source](per-residue-values.md#the-lookup-step-a-named-source): the view
adds the step when no step gives a column of that name, and the column keeps the
field's name, title and scale. The same records take other reductions and
filters there, such as the highest score of the likely pathogenic substitutions,
and a structure's `filter` can test either column.

- `alphaMissense`: the mean AlphaMissense pathogenicity of every substitution at
  the residue (`mean score`), from AlphaFold DB's
  `AF-<accession>-F1-aa-substitutions.csv`, blue (likely benign, 0) through
  white (0.5) to red (likely pathogenic, 1).
- `clinvarPathogenicCount`: how many distinct missense substitutions ClinVar
  calls pathogenic or likely pathogenic at the residue (`distinct substitution`
  over the records whose `category` is one of those two), pale for none to dark
  red for four or more. The plugin reads NCBI's ClinVar VCF by range over the
  transcript's coding span (`vcf_GRCh38` or `vcf_GRCh37`, after the connected
  genome view's assembly) and keeps single-base substitutions whose aggregate
  `CLNSIG` says `Pathogenic` or `Likely_pathogenic`; a conflicting
  classification does not count. Each one is translated on the transcript's own
  codon, so a variant that is synonymous, nonsense or non-coding on this
  transcript drops out.
- `uniprotVariantCount`: how many natural variants the UniProt entry lists at
  the residue (`count` of its features whose `type` is `Natural variant`), pale
  for none to dark purple for ten or more. p53 has up to 11 at a residue.

AlphaMissense and UniProt's features number a UniProt entry, so their values
land the way the UniProt feature tracks do: one to one on an AlphaFold model of
the entry, through SIFTS on a PDB entry. Every residue of an AlphaFold isoform
model stays grey, since the scores do not number it, as does a structure with no
UniProt entry, and, under AlphaMissense, a model mapped one to one whose chain
spells the entry differently (a model folded from an older revision).

ClinVar is read off the genome, so its values land through the structure's
alignment to the transcript, as a genome hover does. A structure stays grey when
it has no transcript, when its transcript has no connected genome view to read
the assembly from, or when that view shows an assembly other than GRCh38 or
GRCh37. `hg38`, `hg19`, `GRCh38.p14` and NCBI's accessions for them
(`GCF_000001405.26`–`.40`, `GCA_000001405.15`–`.29` for GRCh38;
`GCF_000001405.13`–`.25`, `GCA_000001405.1`–`.14` for GRCh37) count, T2T's `hs1`
does not. A mitochondrial gene on hg19 stays grey too: hg19's chrM is NC_001807,
not the rCRS that GRCh37's VCF numbers as `MT`. When most of the variants read
under a transcript disagree with the genome on `REF`, the assembly is taken for
another build and the structure stays grey with a message saying so.

A residue nothing places stays grey. The structure's header row says why a
structure is grey, and a failed download says so there too; switching to another
field and back retries it.

The values arrive after the structure is shown and only recolor it: a selection
and the camera do not wait for them. The view's ready marker does, so a capture
lands on the painted cartoon.

`alignmentDomain` colors by the domains an MSA view
([jbrowse-plugin-msaview](https://github.com/GMOD/jbrowse-plugin-msaview)) draws
on its query row, such as NCBI CDD hits, and draws the alignment's sites as
sticks on their side chains. It names a lookup of the connected alignment, as
`alphaMissense` names AlphaMissense's, and the view writes the lookups and the
mark out. A launch of 2HBS, sickle-cell hemoglobin with its hemes bound, mapped
to HBB beside an MSA view of its CDD hits,

```json
{
  "type": "ProteinView",
  "gene": "HBB",
  "pdbId": "2HBS",
  "encoding": { "color": { "field": "alignmentDomain" } }
}
```

opens with:

```json
{
  "encoding": { "color": { "field": "alignmentDomain" } },
  "transform": [
    {
      "type": "lookup",
      "from": {
        "source": "msa",
        "filter": [{ "field": "kind", "equal": "domain" }]
      },
      "ops": [
        { "op": "smallest", "field": "accession", "as": "alignmentDomain" }
      ]
    },
    {
      "type": "lookup",
      "from": {
        "source": "msa",
        "filter": [{ "field": "kind", "equal": "site" }]
      },
      "ops": [{ "op": "smallest", "field": "accession", "as": "alignmentSite" }]
    }
  ],
  "marks": [
    {
      "mark": { "type": "stick", "atoms": "sidechain" },
      "filter": [{ "field": "alignmentSite", "valid": true }],
      "encoding": { "color": { "field": "alignmentSite" } }
    }
  ]
}
```

In grammar-of-graphics terms:

- **Data**: msaview's `connectedDomains`, `{ features, colors }`: one feature
  per accession with its genome regions, a `kind`, `domain` or `site`, and in
  `fields` the fields the alignment's marks read; and by field the ordinal scale
  the alignment deals it, `accession` always, each other key a field one of its
  marks colors by. The MSA view pairs with the structure by sharing its
  `connectedViewId`; the `msa` source of
  [per-residue values](per-residue-values.md#the-lookup-step-a-named-source)
  reads it.
- **Layers**, filtered on `kind`: the `alignmentDomain` column holds the domains
  and the `alignmentSite` column the sites, so a site never hides the domain it
  sits in. The view's color paints the structure by the first; the stick mark
  draws on the residues the second gives a value, over the cartoon. A site such
  as HBB's heme pocket then shows as side chains reaching into the heme.
- **Color channel**: both columns read `colors.accession`, each accession in the
  color the alignment fills it with; a column over another field reads that
  field's entry of `colors`.
- **Marks**: every representation of the structure takes the view's color, the
  domain, Mol\*'s ball-and-stick of a ligand's bonded residues included, so the
  heme-bonded His92 draws there in the Hb-beta-like domain's color. The mark's
  `atoms: "sidechain"` draws each site residue's side chain with the CA it meets
  the cartoon at, in the site's color, His92's in the heme site's.
- **Draw order**: each residue takes the smallest feature over it, as the
  alignment draws the smallest on top, so a residue two sites share shows the
  smaller site.
- **Guide**: the view's key, "Domains from the alignment", names the domains on
  the structure, and the mark's key, "Sites from the alignment", the sites.

The plugin maps each region to the transcript's residues, then to the structure
through its alignment to the transcript, the path a genome hover takes:

- Residues outside every domain, and chains other than the mapped one, stay grey
  under the key's no-value row.
- Toggling a domain or hiding the overlay in the MSA view redraws both columns.
- With no MSA view on the genome view, or none showing domains, the structure
  stays grey and its header row says which. An alignment with no site on the
  structure, such as a Pfam or InterPro domain alone, draws no sticks and adds
  no notice.
- The color menu's **Sites from the alignment as side chains** adds and removes
  the mark; another color keeps it.
- Each column reads beside any other color, and a filter or a mark can test it:
  a structure's `filter: [{ "field": "alignmentDomain", "valid": true }]` draws
  the residues inside the alignment's domains alone.

The alignment panel also lists the alignment's domains as rows, whatever the
view colors by; see
[UniProt feature tracks](how-it-works.md#rows-from-the-alignment).

`exon` colors each residue by the exon of the structure's transcript its codon
sits in, which shows the part of the fold an exon builds: what a skipping event
removes, where an alternative exon lands, whether an exon matches a domain.

- **Numbering**: exons count from the transcript's 5′ end, from the genome's
  right on the minus strand. The feature's `exon` subfeatures are the exons when
  it has them (GFF3, GTF), so a 5′ UTR exon is counted and the numbers are the
  gene's own, GENCODE's `exon_number`. Without them, its CDS and UTR rows are
  joined where they touch, which rebuilds the exons of a bigBed or BED12
  transcript. A feature with CDS rows alone cannot say how many UTR exons come
  first, so its numbers count coding exons and the legend says "Coding exon".
- **Alignment indels**: blocks 9 bp apart or closer are one exon. A RefSeq
  transcript's blocks come from its alignment to the genome, and an indel there
  opens a gap of a base or a few inside an exon: canine SOD1 (NM_001003035.1 on
  canFam4) carries a 1-bp gap at 27,125,696 that split its fourth exon and
  numbered a five-exon gene as six. No intron is that short: the shortest known
  are 15 bp, in the ciliate _Stentor_, and a mammal's run to tens of bp. Only
  the numbering changes; the codons, and every residue's genome position, are
  read from the blocks as given, so the base an indel skips is still in no
  codon.
- **Split codons**: a codon an intron splits takes the exon holding two of its
  three bases. Only a boundary in phase 1 or 2 splits a codon, so a "junction"
  color would mark some boundaries and not others.
- **Colors**: Tableau 10 without its grey, repeated along the transcript, so
  neighboring exons always differ. The legend has one row per color naming every
  exon it paints ("Exons 1, 10, 19"), which keeps a 50-exon gene to nine rows.
  The hover readout ends with the residue's exon while the view colors by exon,
  named as the legend names it ("Coding exon 3" under coding numbering), and
  `structure.locateResidues` always carries it (see
  [Locating a residue](#locating-a-residue)).
- Residues the alignment to the transcript does not reach, and chains other than
  the mapped one, stay grey. A structure with no transcript stays grey and its
  header row says so.

### `structures`

Each entry of `structures` is one structure: a source (`url`, `data`,
`uniprotId`, `alphaFoldComplexId`, `pdbId` or `datasetId`) and, optionally,
`initialTranscriptResidues`, `initialResidues`, `initialSelection`,
`mappedEntityId`, `pairwiseAlignment`, `alignmentImported`, `show`, `assembly`,
`chains`, `filter` and `fileName`, the name that labels a structure given as
`data` (beside any other source it is ignored, with a warning). `feature`,
`userProvidedTranscriptSequence` and `connectedViewId` written on the launch are
the defaults every entry shares, and an entry may carry its own. An entry with a
`feature` of its own and no `userProvidedTranscriptSequence` is aligned to that
feature's translation, and to the launch's sequence, with a warning, only where
it cannot be translated.

Written on the launch itself, the per-structure keys describe its one structure.
Beside `structures` they apply to no structure, so the launch reports each by
name and ignores it; put a selection on the entry it selects in. The exception
is `uniprotId` beside `gene`, which still chooses the entry the gene lookup
picks an isoform against.

The launch reports, as a warning naming the entry, an entry with an unknown key
(`structures[1] ignored unknown key(s): ulr`), a value of the wrong type, and an
entry naming no source. The launch drops what it reports and opens the rest; it
fails only when no structure is left and no `gene` supplies one.

† `showHighlight` selects every aligned residue on the structure and bands the
matching columns in the alignment panel. A selection made afterwards replaces
the highlight on the structure.

‡ `showProteinTracks`, `autoScrollAlignment` and `alignmentZoom` act inside the
alignment panel, so each needs `showAlignment`. `showAllFeatureTracks`,
`compactTracks` and `trackHeight` change the feature tracks, so each needs
`showAlignment` and `showProteinTracks`. The view clamps a `trackHeight` outside
2 to 40 px to the nearer limit.

### `datasetId`

`datasetId` names one of the datasets a site's config declares under
`protein3d.datasets`
([your own structures](#for-a-whole-genome-a-dataset-in-the-config)), and opens
the structure its mapping file lists under the launch's `transcriptId`, else
under its `gene`. The id is matched as the dialog matches it: a version on one
side only, and Ensembl's and NCBI's prefixes, are ignored. The launch takes the
first line listed under the id, as its `url`, and the line's UniProt accession
as `uniprotId` unless the launch names one.

```json
{
  "type": "ProteinView",
  "datasetId": "colabfold",
  "transcriptId": "ENST00000369535",
  "connectedView": {
    "assembly": "hg38",
    "loc": "chr1:114,704,469-114,716,894",
    "tracks": ["hg38-gencode"]
  }
}
```

An entry of `structures` may carry its own `datasetId`, looked up by the same
`transcriptId` or `gene`, to put the site's structure beside AlphaFold DB's or a
PDB entry:
`"structures": [{ "datasetId": "colabfold" }, { "uniprotId": "P01111" }]`.

The launch fails with an on-screen error when the config declares no dataset by
that id, when the launch names neither `transcriptId` nor `gene`, or when the
dataset lists nothing under them. A `gene` alone finds a structure only in a set
keyed by gene; name the `transcriptId` for one keyed by transcript.

### `variant`

`variant` names one genome base, and optionally the substitution there:

- `chr17:7674220 C>T`: a 1-based position, then the reference and alternate
  bases on the genome's forward strand, the way a VCF line or an HGVS `g.` name
  spells them. Commas in the number and the space before the change are
  optional, and the refName may be any alias the assembly knows.
- `chr17:7674220`: the position alone.

The launch translates the variant on each structure's transcript, the entry's
own `feature` or else the launch's (`gene`, `transcriptId` or `feature`),
reading the codon off the launch's assembly (see
[`connectedView`](#connectedview)), then:

- adds a session highlight on the base, labelled with the protein change. The
  genome view draws it as a band, and each structure on the transcript draws the
  residue as a labelled sphere, the label read as the residue the structure has
  there (`R248Q` reads `Arg248` on wild type, `Gln248` on an R248Q structure),
- seeds `initialTranscriptResidues` on the residue of its own transcript for
  every structure that declares no selection of its own, so the camera frames
  it. An isoform numbers the codon its own way: on TP53's Δ133 isoform R248 is
  residue 116. A structure whose transcript does not hold the codon opens
  unseeded.

The label is the change in one-letter code on the transcript's numbering, the
launch's transcript where it holds the codon, otherwise the first structure's
that does:

| Change                | Label   |
| --------------------- | ------- |
| missense              | `R248Q` |
| synonymous            | `R248=` |
| nonsense              | `R248*` |
| a position, no change | `R248`  |

A synonymous or nonsense change still opens, since the residue is a real place
on the structure; only a missense label is rewritten to the structure's residue.

The launch refuses, with an error naming the variant, when:

- the text is neither spelling,
- neither the launch nor any entry of `structures` names a transcript, or there
  is no connected genome view to read an assembly from,
- the assembly has no such sequence,
- on every structure's transcript, the base is outside a whole codon of the
  coding sequence (an intron, a UTR, another chromosome, a codon cut short by
  the CDS's phase), or in its stop codon; the error names each transcript's
  reason,
- the reference base is not the genome's
  (`names G as the reference base, and the genome has C there`), which on a
  minus-strand gene usually means the bases were written on the transcript's
  strand rather than the genome's.

A codon split by an intron reads in the transcript's order, and a minus-strand
transcript complements the bases, as the ClinVar color does.

### `connectedView`

`connectedView` takes the settings of a `LinearGenomeView` session spec entry —
`loc`, `assembly` and `tracks`, where `tracks` is a list of trackIds (or
`{ trackId, displaySnapshot }` objects) that must exist in the target config:

```js
connectedView: {
  assembly: 'hg38',
  loc: 'chr17:7,668,421-7,687,550',
  tracks: ['hg38-ncbiRefSeqCurated'],
}
```

Write them flat, as shown; JBrowse 5 deprecates nesting them under `init`.

A launch works on one assembly: it looks its `gene` or `transcriptId` up there,
places its `variant` there and connects through it. That is the assembly of the
`connectedViewId` view (the one it is navigating to, while it still is), else
`connectedView.assembly`, else the session's when it holds only one. A `gene`
naming none of these is looked up on the session's first assembly, and the
launch stays on that one. A `transcriptId` or `variant` without a `gene` in a
session of several assemblies fails, asking for `connectedView.assembly` or a
`connectedViewId`, rather than reading another assembly's bases.

### Feature shape

`feature` is a serialized transcript, the shape a JBrowse feature's `.toJSON()`
produces. The genome↔protein mapping reads its `strand` and its `CDS`
subfeatures (absolute, 0-based half-open coordinates, with `phase`), so a
minimal `feature` looks like:

```json
{
  "uniqueId": "NM_000546.6",
  "refName": "chr17",
  "start": 7668420,
  "end": 7687490,
  "strand": -1,
  "type": "mRNA",
  "name": "TP53",
  "subfeatures": [
    {
      "type": "CDS",
      "refName": "chr17",
      "start": 7676520,
      "end": 7676594,
      "phase": 0
    },
    {
      "type": "CDS",
      "refName": "chr17",
      "start": 7675993,
      "end": 7676272,
      "phase": 0
    }
  ]
}
```

Each codon maps to one residue, and the mapping skips intronic and UTR positions
and ignores exon subfeatures. Only the `exon` color reads them, to number the
exons; a feature with CDS alone colors by coding exon.

### `ProteinAnnotationView`

The `LaunchView-ProteinAnnotationView` extension point opens the 1D protein view
of a UniProt entry; [launching](#the-1d-protein-view-proteinannotationview) has
a working link.

| Parameter         | Required | Description                                                                 |
| ----------------- | -------- | --------------------------------------------------------------------------- |
| `uniprotId`       | Yes\*    | UniProt accession; an isoform suffix (`P04637-7`) opens its entry           |
| `gene`            | Yes\*    | Gene name, found through the assembly's text search index                   |
| `transcriptId`    | No       | Transcript id/name to resolve from `connectedView`                          |
| `connectedView`   | No       | LinearGenomeView settings (`loc`/`assembly`/`tracks`) to create and connect |
| `connectedViewId` | No       | ID of an existing connected LinearGenomeView                                |

\* Provide `uniprotId`, `gene`, or both. `gene` and `transcriptId` resolve the
transcript exactly as they do for a ProteinView, and `gene` alone also finds the
entry. A `uniprotId` beside `gene` picks the transcript that matches its
AlphaFold model, so `P04637-7` links isoform 7's transcript to P04637's view.
Without either the view opens unlinked, and the launch warns about a
`connectedView` or `connectedViewId` it then has no use for. It also warns about
an unknown key (`ignored unknown key(s): pdbId`) or a value of the wrong type,
and drops it.

## Reading the result

A launch makes choices nobody wrote down: which chain the transcript maps to,
how well it aligns, which residues a fusion partner took. The header shows them
to a reader; a script or an agent reads the same things off the view model.

- **In:** an open ProteinView, from `session.views`, as
  `jb.session.views.find(v => v.id === viewId)`
- **Out:** plain data: what each structure resolved to, which residue a codon
  makes, in every numbering, and the short launch that re-opens the view

The examples are read off TP53 (ENST00000269305.9) beside 1TUP on hg38, the e2e
leg `opens several structures from one spec`, which asserts them.

### `view.report`

```js
await jb.waitReady(60000)
const view = jb.session.views.find(v => v.id === viewId)
return view.report
```

```jsonc
{
  "loading": false,
  "notices": [],
  "structures": [
    {
      "label": "1TUP",
      "source": "pdb",
      "url": "https://files.rcsb.org/download/1TUP.cif",
      "pdbId": "1tup",
      "uniprotId": "P04637",
      "transcript": "ENST00000269305.9",
      "show": true,
      "loading": false,
      "mapping": {
        "entityId": "3",
        "chains": ["A", "B", "C"],
        "aligned": 219,
        "identical": 219,
        "transcriptLength": 393,
        "structureLength": 219,
        "identity": 1,
        "identityOverShorter": 1,
        "structureCoverage": 1,
        "transcriptStart": 94,
        "transcriptEnd": 312,
        "lowSimilarity": false,
        "exactMatch": false,
        "imported": false,
        "fusionPartnerResiduesUnmapped": 0,
      },
    },
  ],
}
```

- `loading` is the view's ready marker: true while a structure loads, aligns,
  waits on RCSB, or a color is still being painted.
- `error` is set only when the view cannot draw at all (Mol\* failed to start).
- `notices` lists what failed and left the view working, the same messages the
  banner shows: a superposition, a recolor, a navigation, a stored alignment
  that no longer matched its chain and was recomputed. A notice does not end
  `loading`, so a capture still waits for the work the notice describes.
- Each structure's `error` is a load that failed; `status` is the line beside
  its label, such as a color field that leaves it grey.
- `selection` is what is selected on the structure, as 0-based half-open
  position ranges; pass them to `locateResidues({ positions: selection })` to
  name them in every numbering.
- `mapping` is absent until the alignment settles, and for a structure opened
  without a transcript. Its numbers are p2s_mapper's `alignmentQuality`, and
  `lowSimilarity` is the verdict behind the header's warning chip.
  `fusionPartnerResiduesUnmapped` counts residues the alignment paired but RCSB
  assigns to a protein fused to the transcript's, which the view unmaps.
- `superposition` says how a structure after the first was placed: `method` is
  `residue-core` (the same protein's chain, fit on the rigid core of its
  transcript-matched residues), `tm-align`, `residue-pairs` (a chain too short
  or too unlike for TM-align, fit on all its transcript-matched residues) or
  `unmoved` (too few of those, or under half of them identical, to be the same
  protein's). `structure` names the chain copy aligned and `pivot` the placed
  structure's it lay on; `tmScore`, `rmsd` and `alignedLength` are TM-align's
  over those chains, and `pairs` counts the residues aligned to the same
  transcript position, with their `identity` and, once placed, their `rmsd` and
  their `core`: the `count` within 3 Å of each other and its `rmsd`.
  `transcriptsAligned: true` says the two map to different transcripts, so
  `pairs` are the residues an alignment of the two translations pairs. With the
  view's `superposeOn`, a structure mapped to the transcript carries
  `superposeOn`: its `transcriptResidues`, `use` (`fit` when the placement was
  made on the region's residues, `unused` when they were too few or too unlike
  and it was placed as without one), `transcriptOf` (the structure whose
  transcript the region counts along, given when the two do not both map to that
  transcript) and the region's `pairs`, placed when `fit`; `pairs` beside it
  still covers every residue, so the two show how far the rest of the chain lies
  from the region. `description` is the header chip's tooltip and the line in
  Mol\*'s log, and names the region. Absent for the first structure and a lone
  one.

### `view.launchSpec()`

`view.report` says what a view resolved; `view.launchSpec()` says how to open it
again. It resolves to a session spec of one `ProteinView` entry, in the launch
form this page describes, and `lost`, a line for each thing the view has that
the entry does not carry:

```js
const { spec, lost } = await view.launchSpec()
const link = new URL(location.href)
link.searchParams.set('session', `spec-${JSON.stringify(spec)}`)
return { link: link.href, spec, lost }
```

```jsonc
{
  "spec": {
    "views": [
      {
        "type": "ProteinView",
        "transcriptId": "ENST00000269305.9",
        "connectedView": {
          "assembly": "hg38",
          "loc": "17:7,668,411..7,687,540",
          "tracks": ["gencode.v44.annotation.sorted.gff3"],
        },
        "structures": [
          { "uniprotId": "P04637", "mappedEntityId": "1" },
          {
            "pdbId": "1TUP",
            "initialResidues": { "start": 248, "end": 248 },
            "mappedEntityId": "3",
          },
          {
            "pdbId": "1YCR",
            "initialTranscriptResidues": [
              { "start": 17, "end": 19 },
              { "start": 22, "end": 24 },
            ],
            "mappedEntityId": "2",
          },
        ],
      },
    ],
  },
  "lost": [],
}
```

`jb.addView(spec.views[0])` opens the entry in the same session, and an agent
edits it as any other launch: add a mark, swap a structure, then open it.
`jb.mst.getSnapshot(view)` restores a view exactly, but it spells out every
structure's transcript feature and translation, hundreds of lines; the spec says
the same in a few.

- A structure goes by the shortest source that opens the same file: `pdbId` for
  RCSB's mmCIF, `uniprotId` for the AlphaFold model the accession opens,
  `alphaFoldComplexId`, else `url`. A structure opened from `data` is left out,
  with the marks and distances on it, and `lost` says so: a link cannot carry a
  file's text.
- `mappedEntityId` pins the chain each structure maps to, the one a re-launch
  would choose unless someone picked another.
- The transcript goes by `transcriptId`, one of the feature's own names, only
  after `launchSpec` has looked it up as a re-launch would, on the connected
  genome view's assembly, location and tracks, and found the same feature and
  translation. Otherwise, or when a structure has no transcript, each structure
  spells its `feature` and `userProvidedTranscriptSequence` out. A structure
  whose transcript differs from the first's carries its own.
- `connectedView` is the genome view as it stands: its assembly, the locus it
  shows and its tracks by trackId. Its display settings are not carried, and a
  launch connects every structure to the one genome view it opens, so a
  structure connected elsewhere is a `lost` line.
- The view's settings and figure appear only where they differ from a launch's
  defaults, but for the seven a Tune menu toggle remembers (`showAlignment`,
  `alignmentZoom` and the rest), which are always written: left unset, each
  would take the preference of whoever opens the link. `superposeOn` is written
  as set. `encoding` is written without the lookup steps and the sites mark its
  color adds on its own; where that mark was taken off, the steps are written
  out, which keeps a launch from adding it.
- Selections are the `initialSelection`, `initialResidues` and
  `initialTranscriptResidues` the view was opened with. A selection clicked
  since is a `lost` line; `report`'s `selection` is the value to write as
  `initialSelection`.
- The camera is the fixed `camera`, if any; to keep the one on screen, first
  `view.applyFigure({ camera: view.currentCamera() })`.
- Which structure's alignment panel is open is not carried: a re-launch opens
  the first's, or the one a selection seeds.

The example is the e2e leg `opens several structures from one spec`, read back
after its launch, the spec it was opened from but for the chains and the locus
the genome view settled on.

### Locating a residue

`structure.locateResidues(target)` takes the selection forms a spec takes and
answers each residue in every numbering:

```js
const [tup] = jb.session.views.find(v => v.id === viewId).structures
return tup.locateResidues({ residues: { start: 248, end: 248 } })
```

```jsonc
[
  {
    "position": 154,
    "residue": 248,
    "labelSeqId": 155,
    "chains": ["A", "B", "C"],
    "structureLetter": "R",
    "transcriptResidue": 248,
    "transcriptLetter": "R",
    "codon": { "refName": "chr17", "start": 7674218, "end": 7674221 },
    "locus": "chr17:7674219-7674221",
    "exon": 7,
    "exonNumbering": "transcript",
  },
]
```

- `residues` is author numbering, the way a paper cites a site;
  `transcriptResidues` is 1-based on the transcript's translation; `positions`
  is 0-based on the structure's sequence.
- The answer is undefined while the structure is loading (`report`'s `loading`):
  its chain, its alignment and the unmapping of a fusion partner can all still
  change it.
- `codon` is 0-based half-open on the transcript's own refName, its outer bounds
  when an intron splits it; `locus` is the same codon as a 1-based locString,
  for `navToLocString`.
- `exon` is the transcript's exon the codon sits in, numbered as the `exon`
  color numbers it ([launch parameters](#encoding-and-transform)), and
  `exonNumbering` says how: `transcript` counts the gene's exons, `coding`
  counts coding exons alone, for a feature with CDS rows and nothing else. A
  codon an intron splits also has `codonExons`, every exon it spans, and `exon`
  is the one holding two of its bases.

`structure.locateGenomeRegion({ refName, start, end })` goes the other way: each
transcript residue whose codon overlaps a 0-based half-open region, in
transcript order, or undefined while the structure is loading. The refName may
be any alias the connected genome view's assembly knows; without a connected
view it has to match the transcript's own spelling. A residue the structure
lacks keeps its transcript fields and has no structure fields, so "the crystal
does not hold this codon" is an answer rather than an empty list.
`view.locateGenomeRegion(region)` asks every structure of the view.

A launch's [`variant`](#variant) reads back the same way: its highlight is in
`session.highlights`, 0-based half-open on the assembly's canonical refName and
labelled with the protein change, and `locateGenomeRegion` on that highlight
answers the residue it selected. The e2e leg
`opens on a variant, labelled on the genome and selected in 3D` asserts both for
R248Q on 1TUP.

The lookups are p2s_mapper's `locateStructureResidue`, `locateTranscriptResidue`
and `locateGenomeBase`, which work without a browser from a mapped entity, an
alignment and g2p_mapper's genome mapping.

### Changing what the view draws

To change what the view draws rather than read it, `view.applyFigure` sets the
camera, marks, distances, surface, style and the residues structures are
superposed on (`superposeOn`, also `view.setSuperposeOn`), and
`view.currentCamera()` reads the camera back; see
[figure properties](sessions.md#figures).
