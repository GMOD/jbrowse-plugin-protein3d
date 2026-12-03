# Per-residue values: color a structure by data

The view's color is JBrowse's own color channel, `encoding: { color }`, the
spelling a JBrowse track display takes: a `field`, a `scale` that turns its
values into colors, and a `legend`. A field is one of the view's own residue
properties (`plddt`, `hydrophobicity`, `chain`, ...; see
[launching](launching.md#encoding-and-transform)) or a column that a `transform`
joined onto the residues.

- **In:** a genome track under each residue's codon, ClinVar's or
  AlphaMissense's records, the features a connected MSA view draws, or values a
  session gives per residue, joined by a `lookup` step
- **Out:** the cartoon colored by one value per residue, with a legend

The `lookup` step is this plugin's own. It is not Vega-Lite's `lookup`, which
joins one table to another by key; this one joins a genome track's features, a
named source's records, or a session's values, onto the structure's residues.
The host has no `lookup` step yet, so a JBrowse display will not read these
steps.

Both parts follow the live model: a new track, reduction or scale recolors the
structure.

## Highlight named residues

The common case is a handful of residues a figure marks. Give each one a name,
give every other residue of the structure's chain a `default`, and color the
names:

```jsonc
{
  "views": [
    {
      "type": "ProteinView",
      "gene": "KRAS",
      "transform": [
        {
          "type": "lookup",
          "from": {
            "values": {
              "12": "Residue 12",
              "60": "Switch II",
              "61": "Switch II",
            },
          },
          "default": "KRAS",
        },
      ],
      "encoding": {
        "color": {
          "field": "value",
          "scale": {
            "domain": ["Residue 12", "Switch II", "KRAS"],
            "range": ["#d1007a", "#3f8fa6", "#d9dde3"],
          },
          "legend": { "title": "KRAS G12C" },
        },
      },
    },
  ],
}
```

- `values` is keyed by 1-based position in the transcript's protein, and the
  column is named `value` unless `as` names it.
- `default` is what every residue of the mapped chain the session gives no value
  takes, here all of KRAS but the three residues named. It is an ordinary name:
  it takes a color in `range` and a row in the key like the others, and the key
  has no no-value row.
- A column of names paints through an ordinal scale, so `scale.type` is not
  needed. `domain` lists the names in key order and `range` gives each its
  color.
- Other chains and ligands are not part of the field. They keep a fixed grey
  that `range` does not change, and the key has no row for them.

Leave `default` out to mark the residues alone: a residue of the mapped chain
with no value then takes `scale.invalid`, and the key ends in a row for it that
`legend.invalid` names: the scale gives those residues their color and the
legend their name.

Values that cannot be placed leave the structure grey and say why beside its
label: `No values to color the residues by` for an empty `values`,
`None of the values fall on this structure's residues` when none lands, and the
alignment's own reason when the structure has no alignment to the transcript
coming, such as `This structure has no chain to align`.

## One track under each codon

Join the genome track with a `lookup`, then color by the column it makes. This
launch is complete: it adds the BRCA1 saturation genome editing track
(`BRCA1.sge.residue_mean.bw`, each residue's mean missense score on all three of
its codon bases, loss of function negative), opens 1T15 against NM_007294.4 and
colors it by the published cuts:

```jsonc
{
  "views": [
    {
      "type": "ProteinView",
      "pdbId": "1T15",
      "transcriptId": "NM_007294.4",
      "connectedView": {
        "assembly": "hg38",
        "loc": "chr17:43,044,295-43,125,483",
        "tracks": ["hg38-ncbiRefSeqCurated"],
      },
      "transform": [
        {
          "type": "lookup",
          "from": { "trackId": "brca1-sge-residue-mean" },
          "ops": [{ "op": "mean", "field": "score", "as": "sge" }],
        },
      ],
      "encoding": {
        "color": {
          "field": "sge",
          "scale": {
            "type": "threshold",
            "domain": [-1.328, -0.748],
            "range": ["#d7191c", "#fdae61", "#abd9e9"],
            "names": ["abnormal", "intermediate", "normal"],
          },
          "legend": { "title": "BRCA1 SGE residue mean" },
        },
      },
    },
  ],
  "sessionTracks": [
    {
      "type": "QuantitativeTrack",
      "trackId": "brca1-sge-residue-mean",
      "name": "BRCA1 SGE residue mean",
      "assemblyNames": ["hg38"],
      "adapter": {
        "type": "BigWigAdapter",
        "uri": "https://jbrowse.org/demos/brca1/BRCA1.sge.residue_mean.bw",
      },
    },
  ],
}
```

On a launch, `encoding` and `transform` sit on the ProteinView beside the
structure and its transcript, and `sessionTracks` sit on the session beside
`views`. The view saves them in a session as written. The menu entry **Genome
track...** in the header's palette menu writes the same two members.

## Reference

### The `lookup` step: a genome track

```jsonc
{
  "type": "lookup",
  "from": {
    "trackId": "clinvar-vcf",
    "filter": [{ "field": "FILTER", "equal": "PASS" }],
  },
  "ops": [
    { "op": "max", "field": "INFO.AF", "as": "af" },
    { "op": "count", "as": "variants" },
  ],
}
```

- `from.trackId` is any session or config track on the genome view's assembly: a
  bigWig or bedGraph, a feature track, or a variant track. Where features
  overlap a base, the highest score counts.
- Each entry of `ops` makes one column, reducing the features under a residue's
  codon. `op` is `mean`, `max`, `min`, `count` or `distinct`. `field` names what
  to read, in place of `score`, spelled as jbrowse-components' variant displays
  name a record field: `INFO.AF`, `QUAL`, or `INFO.AF.1` for one allele. A VCF
  record has no `score`, so a variant track needs a `field`, or `count`. A list,
  which is what a multi-allelic site's `INFO.AF` holds, gives its highest
  number, the same rule as overlapping features. A `jexl:` expression is
  refused.
- `as` names the column, and every op needs one, `count` included, as in
  Vega-Lite's aggregate transform. The color's `field` is that name. An op
  without it is refused, naming the step and the op.
- `op: "count"` paints how many features fall on each residue's codon, and reads
  no value, so it refuses a `field`. A feature counts once on every residue
  whose codon it touches: a deletion across a codon boundary changes both
  residues. A VCF indel's first base is the padding base VCF writes before the
  event, unchanged, so where every alternate allele keeps it the record reads
  from the base after, for a count and a score alike: a 1-bp deletion of a
  codon's leftmost base counts on that codon, not also on the neighbour holding
  the padding base. An insertion, whose REF is the padding base alone, counts on
  that base's residue. A residue no feature falls on reads **0**, not grey,
  because the request searched every codon of the transcript, so no feature is
  an observed zero, not a missing value.
- `op: "distinct"` paints how many different values `field` holds among the
  features on each residue's codon, Vega-Lite's name for it, so it needs a
  `field`. Each entry of a list is one value, so
  `{ "op": "distinct", "field": "ALT", "as": "alleles" }` counts the different
  alternate alleles. Like a count it reads 0 where no feature falls.
- `from.filter` keeps only the features every predicate passes, for a count and
  a score alike. It is the structure `filter`'s grammar, Vega-Lite's field
  predicates, over feature fields named as `field` names them:
  `{ "field": "FILTER", "equal": "PASS" }`,
  `{ "field": "INFO.AF", "gte": 0.01 }`. A predicate takes `equal`, `oneOf`,
  `lt`, `lte`, `gt`, `gte`, `range` or `valid`. A list field passes `equal` and
  `oneOf` when any entry does; the bounds test the number a `field` would read,
  a list's highest. A feature without the field passes nothing but
  `"valid": false`, which keeps exactly those; `"valid": true` keeps the rest.
- A track that leaves the structure grey says so beside the structure's label:
  no features under the transcript's coding bases at all (which a count would
  otherwise paint as all zeros, though a VCF missing the chromosome looks the
  same), features that carry no number in `score` or the named field, or
  features none of which passes `filter`.

A lookup column's legend is titled by what a residue shows, such as
`ClinVar VCF (max INFO.AF per codon)`, unless `legend.title` is written.

### The `lookup` step: a named source

```jsonc
{
  "type": "lookup",
  "from": {
    "source": "clinvar",
    "filter": [
      { "field": "category", "oneOf": ["pathogenic", "likely pathogenic"] },
    ],
  },
  "ops": [{ "op": "distinct", "field": "substitution", "as": "pathogenic" }],
}
```

`from.source` names a source the plugin reads itself, in place of a track. Its
records take `filter` and `ops` as a track's features do, and a `count` or
`distinct` column reads 0 where no record passes.

| `source`        | One record per                                                                  | Fields                                                                                                                                                                                       |
| --------------- | ------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `clinvar`       | missense substitution ClinVar classifies, placed on the transcript's own codons | `category`, the gravest classification (`pathogenic`, `likely pathogenic`, `conflicting`, `uncertain`, `likely benign`, `benign`, `other`); `substitution`, such as `R248Q`                  |
| `alphaMissense` | substitution in AlphaFold DB's `AF-<accession>-F1-aa-substitutions.csv`         | `score`, 0 to 1; `am_class`, as the file spells it (`LPath`, `Amb`, `LBen`); `substitution`, such as `V600E`                                                                                 |
| `msa`           | feature the connected MSA view draws on its query row, one per accession        | `accession`; `name`, as the alignment's key names it; `kind`, `domain` or `site`; and each other field the alignment's marks read, such as `type`, as a name, from msaview 5.23.0's `fields` |

- A field the source does not yield is refused, and the message lists the ones
  it does. So is a value of `category` or `am_class` the source never writes.
- `mean`, `max` and `min` read a number, so they take `score` alone. `count`
  counts records and reads no field. `distinct` counts the different values of
  its `field`: ClinVar's Met to Ile has three codon routes, three records but
  one `substitution`, so `distinct` and not `count` gives how many changes a
  residue has.
- `valid` is refused on a record field, which every record carries, and on a
  `count` or `distinct` column, which reads 0 where no record passes.
- Where the records come from, and when a structure cannot take them, is in
  [launching](launching.md#encoding-and-transform): ClinVar through the
  transcript and the connected genome view's assembly, AlphaMissense through the
  UniProt entry.
- A column of a source is titled by what it reads, such as
  `AlphaMissense (max score per residue where am_class = LPath)`, and a `mean`,
  `max` or `min` of `score` takes AlphaMissense's blue-white-red scale over 0 to
  1. A column that reads what `clinvarPathogenicCount` or `alphaMissense` lifts
     to keeps that field's title and scale, under any name.
- A filter on the column fails closed when the source cannot be read, as a
  track's does:
  `The filter on pathogenic draws nothing: Could not fetch ClinVar variants for NM_000546.6: HTTP 503`.

`msa` reads the features of the first MSA view
([jbrowse-plugin-msaview](https://github.com/GMOD/jbrowse-plugin-msaview))
connected to the structure's genome view that shows any. It is read as the
alignment changes, not fetched once, so toggling a domain or the overlay there
redraws the structure. Each feature's genome regions are placed on the
transcript's residues and then on the structure's, the path a genome hover
takes.

```jsonc
{
  "type": "lookup",
  "from": { "source": "msa", "filter": [{ "field": "kind", "equal": "site" }] },
  "ops": [{ "op": "smallest", "field": "accession", "as": "alignmentSite" }],
}
```

- Its one reduction is `smallest`: a residue takes the value its smallest
  feature gives `field`, the feature drawn on top where several overlap, as in
  the alignment. A site inside a domain then reads as the site, so a lookup
  filtered on `kind` keeps the two apart.
- A column of `accession` paints in the colors the alignment fills each
  accession with, and one of another field in the colors the first of the
  alignment's marks coloring by it deals, titled by that mark's key. msaview
  5.22.0 and earlier send no marks, so there only `accession` arrives colored.
  `name` and `kind` read the alignment's own members, never a GFF attribute of
  that name a mark reads, so a mark's colors for one do not reach them.
- `alignmentDomain` and `alignmentSite` name the two lookups above, filtered on
  `kind` `domain` and `site`, and keep their titles under any name.
- An empty column is quiet when it is empty as a matter of course: a mark
  filtering or colored by it draws nothing there and raises no notice. It is
  quiet with no MSA view on the genome view or none showing domains, when a step
  filtered on `kind` `domain` or `site` alone, as the two above are, finds none
  of that kind (a domain-only alignment has no sites), and when the features
  passing lie on the transcript's sequence but miss its exons or land on no
  residue of the structure.
- It is loud, a notice naming the mark and the reason, when its step's filter
  tests a field no feature carries, naming the field and listing those the
  features carry (`accession`, `name`, `kind` and each of `fields`), when any
  other filter of the session's own passes no feature, and with no transcript to
  place the features on.
- It is loud too when the features passing lie on no sequence the transcript's
  name matches through the genome view's assembly: the notice names both sides'
  sequence names. That is most often a spelling the assembly has no alias for,
  such as `chr11` against `NC_000011.10`; an alignment of a gene on another
  chromosome, connected to the same genome view, reads the same way.
- A quiet column keeps a mark silent only where it is the reason: the notice
  stays when the rest of the mark's filter passes nothing on a structure, or
  another structure the mark draws on passes nothing with its column full.
- The view's color over an empty column leaves the structure grey and the header
  row says why, quiet or not. A structure's own `filter` on it fails closed and
  says why, as on any column.

### The `lookup` step: values in the session

```jsonc
{
  "type": "lookup",
  "from": { "values": { "248": -2.1, "273": -1.8 } },
  "as": "dms",
}
```

```jsonc
{
  "type": "lookup",
  "from": {
    "values": [
      { "position": 248, "dms": -2.1, "abundance": 0.4 },
      { "position": 273, "dms": -1.8 },
    ],
  },
  "fields": ["dms", "abundance"],
  "default": 0,
}
```

- Positions are 1-based and count on the transcript's protein.
- An object keyed by position gives one column, named by `as` and `value` when
  `as` is left out, as a host `formula` step names its output. It takes no
  `fields`. Rows give several: each row names its `position` and the columns it
  has values for, and `fields` lists the columns. `from.key` may be written as
  `"position"`, which is also its default and the only value it takes.
- A value is a number or a name. A column with any name, or a `default` that is
  a name, paints through an ordinal scale, and a column of numbers through a
  linear one.
- `default` is Vega-Lite's lookup member of the same name: the value every
  residue of the mapped chain takes for each column the step gives when the
  session gives it none. It is a number or a name, and one value serves every
  column of the step. Without it a residue the values leave out has no value.
  The other chains and the ligands stay outside the field either way.
- `position` is the key's name and is not a column name; a column named
  `position` is refused.

### The scale

`scale` is the host's: `type`, `domain`, `range`, `names`, `scheme`, `reverse`,
`domainMin`, `domainMax`, `domainMid`, `domainQuantile`, `unknown` and
`invalid`. The view reads the host's rules, and tells you in the view's banner
where one is not met. A lookup column's own scale is linear for numbers and
ordinal for names, so `scale` can be left out.

- **`linear`**: viridis over the data's extremes by default. `domainMin`,
  `domainMax`, `domainMid`, `range` or `scheme` override it, each end
  independently. `names` names the two ends in the key, `domainMin`'s then
  `domainMax`'s. `domainQuantile`, from 0.5 to 1, closes the open ends at that
  quantile of the values on each side of zero, so one outlier takes neither the
  ramp nor the key; 1, the default, is the extremes.
- **`log`** and **`symlog`**: a ramp that spaces its colors along log2 or
  sign(x)·log(1 + |x|), with the other members as `linear` has them. A log ramp
  whose low end is zero or less starts at 1, a value below it takes the low
  color, and its open ends follow the positive values. `domainMid` sits on the
  scale, and the key runs the ramp end to end.
- **`threshold`**: `domain` gives ascending cuts, as numbers, and `range` one
  color more than cuts. An interval `range` leaves out takes the ramp `scheme`
  sampled once per interval, else the default ramp's sample. A value on a cut
  takes the interval above. `names` names the intervals, and `legend.descending`
  lists the highest first.
- **`ordinal`**: `domain` lists the names to key, in order, and `range` gives
  each a color. A name `domain` leaves out is dealt the next color of the row
  palette, first seen first, or the `unknown` color when one is written, in one
  shared "Other" row of the key.
- **`invalid`** is the color of a residue with no value, on every scale type.

`scheme` names a ramp (`viridis`, `magma`, `inferno`, `cividis`, `juicebox`,
`fall`, `reds`, `blues`, `redblue`, `purpleorange`, `redgreyblue`,
`redyellowblue`) or a categorical scheme (`tableau10`, `tableau20`,
`category10`, `set1`, `set2`, `dark2`, `okabeito`, `tolbright`, `tolmuted`), the
host's names. Written `range` colors win over it where they are listed, and it
wins over a field's own colors:
`{ "field": "residueName", "scale": { "scheme": "okabeito" } }` paints the
residue names in Okabe-Ito's colors, and `plddt` under `reds` its four intervals
in four samples of the ramp.

- On an ordinal scale a categorical scheme gives the `domain` its colors in
  order, and deals every other name, first seen first, the scheme's colors left
  and then their re-lit laps, so no name leaves the scheme; `reverse` turns it
  round. List the names in `domain` to pin each one's color.
- A ramp on an ordinal scale is sampled once per `domain` value, the field's own
  domain where none is written (`structure`'s structures, `residueName`'s
  residues). With no domain at all it paints the row palette, and the banner
  says so.
- A categorical scheme on a ramp or threshold scale paints the default ramp, and
  the banner says so.

```json
{
  "encoding": {
    "color": { "field": "chain", "scale": { "scheme": "okabeito" } }
  }
}
```

### The no-value row

A residue the field is defined for that has no value takes the `invalid` color,
else a fixed grey. The key then ends in a row for it, named by `legend.invalid`,
else "(no value)", as the host's keys name it. A `default` on a values lookup
gives its residues a value, so they are not in this row. The row appears when:

- `invalid` is written, or
- a drawn residue has no value: a mapped residue the column places nothing on,
  or one the structure itself gives nothing for, such as `X` under
  `hydrophobicity`.

A residue the field says nothing about is not in that row: another chain under a
column the transcript places, or a ligand under `hydrophobicity` or
`secondaryStructure`. It keeps the grey `#cccccc`.

### Several lookups in one view

`transform` takes any number of steps. Each adds its columns, any of which the
color or a structure's `filter` reads:

```jsonc
{
  "transform": [
    {
      "type": "lookup",
      "from": { "trackId": "clinvar-vcf" },
      "ops": [{ "op": "max", "field": "INFO.AF", "as": "af" }],
    },
    {
      "type": "lookup",
      "from": { "trackId": "phyloP" },
      "ops": [{ "op": "mean", "as": "conservation" }],
    },
  ],
  "encoding": { "color": { "field": "conservation" } },
}
```

- Two steps may not give the same column name. A launch and `setColor` refuse it
  and name both steps; give one of them another name with `as` or `fields`.
- A column may not take the name of one of the view's own fields (`plddt`,
  `chain`, `structure`, ...), `residue`, the author residue number, or
  `position`, the transcript position, which keys a lookup's rows.
- A saved session whose setting the view refuses loads with no color, rather
  than not at all. It keeps its lookups when they read on their own, so a filter
  on their columns still works.
- Only the columns the color and the filters read are fetched.

### Filter a structure by the residue table

The color's fields and the lookup columns are one residue table, and a
structure's `filter` reads it the way the color does: every field but
`structure`, plus `residue`, the author residue number, and `position`, the
1-based transcript position a `values` lookup keys on. A filter and the color
read the same value off each residue, so a residue the color paints in the
pLDDT's "Very low" band is the one `{ "lt": 50 }` passes.

The common case is an AlphaFold model drawn without its low-confidence residues,
which leaves the folded domains and drops the disordered linkers that otherwise
wrap them in spaghetti:

```jsonc
{
  "views": [
    {
      "type": "ProteinView",
      "structures": [
        { "uniprotId": "P04637", "filter": [{ "field": "plddt", "gte": 70 }] },
      ],
      "encoding": { "color": { "field": "plddt" } },
    },
  ],
}
```

- p53's model keeps its DNA-binding domain and drops most of the disordered N-
  and C-terminal regions, which AlphaFold places with low confidence.
- `plddt` on an experimental structure reads nothing, since its B-factors are
  not confidence: the structure draws nothing and its header row says so.
- The residue's other properties read the same way, on every chain:
  `{ "field": "secondaryStructure", "oneOf": ["alphaHelix", "betaStrand"] }`
  draws the helices and strands, `{ "field": "residueName", "equal": "CYS" }`
  the cysteines, `{ "field": "mappedChain", "equal": "mapped" }` the chain the
  transcript maps to.

A lookup column reads the same way. This launch draws only the residues of
1TUP's p53 whose ClinVar records carry an ExAC allele frequency of 0.01 or more:

```jsonc
{
  "views": [
    {
      "type": "ProteinView",
      "structures": [
        { "pdbId": "1TUP", "filter": [{ "field": "af", "gte": 0.01 }] },
      ],
      "transcriptId": "NM_000546.6",
      "connectedView": {
        "assembly": "hg38",
        "loc": "chr17:7,668,421-7,687,550",
        "tracks": ["hg38-ncbiRefSeqCurated"],
      },
      "transform": [
        {
          "type": "lookup",
          "from": { "trackId": "clinvar-vcf" },
          "ops": [{ "op": "max", "field": "INFO.AF_EXAC", "as": "af" }],
        },
      ],
      "encoding": { "color": { "field": "af" } },
    },
  ],
  "sessionTracks": [
    {
      "type": "VariantTrack",
      "trackId": "clinvar-vcf",
      "name": "ClinVar VCF",
      "assemblyNames": ["hg38"],
      "adapter": {
        "type": "VcfTabixAdapter",
        "uri": "https://ftp.ncbi.nlm.nih.gov/pub/clinvar/vcf_GRCh38/clinvar.vcf.gz",
      },
    },
  ],
}
```

- The structure draws the residues of the mapped chain whose `af` is at least
  0.01. A residue with no value passes no test, so the other chains and the
  ligands are not drawn either.
- A column takes the operators a feature field does, numbers or names: `equal`,
  `oneOf`, `lt`, `lte`, `gt`, `gte`, `range`, `valid`.
  `{ "field": "af", "valid": false }` draws the mapped chain's residues the
  column gives no value, and refuses another test of the same column, which no
  missing value passes. `valid` is refused on a column with a `default`, which
  fills every residue, and on a `count` or a `distinct`, which read 0 where no
  feature falls, so only a residue outside the alignment would lack a value;
  `{ "field": "variants", "equal": 0 }` draws the residues with no feature.
- The structure draws every residue its other predicates admit until the
  column's values arrive, then narrows. Session highlights and alignment sites
  follow the same residues. The view's ready marker waits for the values.
- A column that cannot load fails closed: the structure draws nothing, since
  showing what the filter asks to hide is the worse error. Its row in the view
  header names the column and the reason, such as
  `The filter on af draws nothing: Could not fetch Genome track scores for ClinVar VCF: HTTP 500`,
  or `no residue has a value` when the track gave nothing under the transcript.
- A session's values need the structure's alignment to the transcript. A
  structure that will not get one, because its alignment was skipped, it failed
  to load, or it has no transcript sequence to align, fails closed the same way:
  `The filter on dms draws nothing: This structure has no chain to align`. While
  a chain pick is still aligning after a skip, the skip's reason still stands.
- A filter on a column the view has no lookup for is refused with the reason,
  and so is a `setColor` that drops a column a structure's filter reads. The
  palette menu and the genome-track dialog report that refusal as a notification
  and leave the color as it was.

### Mark the residues the table selects

A mark takes the same `filter` and draws on the residues it passes, among those
its structure draws, so the residue table can pick out residues to draw over the
cartoon rather than residues to leave out. This view keeps the whole of p53's
model and draws sticks on every residue with a pathogenic ClinVar substitution,
colored by AlphaMissense:

```jsonc
{
  "type": "ProteinView",
  "gene": "TP53",
  "marks": [
    {
      "mark": "stick",
      "filter": [{ "field": "clinvarPathogenicCount", "gte": 1 }],
      "encoding": { "color": { "field": "alphaMissense" } },
    },
  ],
}
```

- `clinvarPathogenicCount` and `alphaMissense` name sources, so the view adds
  their lookups to `transform`, as it does for the color's field, and a session
  saved afterwards carries them. Each column keeps its field's title and scale,
  and the mark's key joins the view's legend.
- The columns a mark reads are fetched with the rest, and a column that cannot
  load draws nothing for that mark and names it in a notice above the view.
  [Sessions](sessions.md#view-properties) has the mark's other members.

### Color by structure

`structure` is one of the view's own fields. It colors each structure of a view
that holds several in a color of its own, named by the structure's label in the
key. The color follows the structure, not its place in the view: adding or
removing another structure leaves it alone.

```jsonc
{
  "views": [
    {
      "type": "ProteinView",
      "structures": [{ "uniprotId": "P04637" }, { "pdbId": "1TUP" }],
      "transcriptId": "NM_000546.6",
      "connectedView": {
        "assembly": "hg38",
        "loc": "chr17:7,668,421-7,687,550",
        "tracks": ["hg38-ncbiRefSeqCurated"],
      },
      "encoding": { "color": { "field": "structure" } },
    },
  ],
}
```

## Worked example: BRCA1 saturation genome editing

The launch under [one track](#one-track-under-each-codon) is this example.
Against NM_007294.4 the track places 325 residues, 210 of them on 1T15 chain A.
R1699 (-1.77), A1708 (-1.43) and S1655 (-1.53) fall below -1.328 and draw red;
M1775 (-0.82) draws orange.

## Worked example: a variant track counted per residue

A cohort VCF (Dog10K, a TCGA mutation set, gnomAD) carries no `score`. NCBI's
ClinVar VCF stands in for one here; its records name `7`, not `chr7`, which the
assembly's aliases resolve. Add it as a session track:

```jsonc
{
  "sessionTracks": [
    {
      "type": "VariantTrack",
      "trackId": "clinvar-vcf",
      "name": "ClinVar VCF",
      "assemblyNames": ["hg38"],
      "adapter": {
        "type": "VcfTabixAdapter",
        "uri": "https://ftp.ncbi.nlm.nih.gov/pub/clinvar/vcf_GRCh38/clinvar.vcf.gz",
      },
    },
  ],
}
```

Colored by a `mean` of `score`, BRAF's AlphaFold model (P15056, against
ENST00000646891.2) stays grey and its label says why:

> Track "clinvar-vcf"'s 1095 features under this transcript carry no number in
> score; name the field to read in ops, such as { op: "max", field: "INFO.AF",
> as: "af" }, or count the features with op "count"

Count the records under each codon instead:

```jsonc
{
  "transform": [
    {
      "type": "lookup",
      "from": { "trackId": "clinvar-vcf" },
      "ops": [{ "op": "count", "as": "variants" }],
    },
  ],
  "encoding": {
    "color": {
      "field": "variants",
      "scale": {
        "type": "threshold",
        "domain": [1, 3, 10],
        "range": ["#f7f7f7", "#fcae91", "#fb6a4a", "#a50f15"],
        "names": ["none", "1–2", "3–9", "10 or more"],
      },
    },
  },
}
```

On 2026-11-04 all 766 residues took a value: 213 read 0, the rest up to 14, and
V600 12. Every record counts, whatever its classification or consequence, so a
synonymous record counts as much as a missense one.

To color by a number the records carry, name it and pick how a codon reduces:

```jsonc
{
  "transform": [
    {
      "type": "lookup",
      "from": { "trackId": "clinvar-vcf" },
      "ops": [{ "op": "max", "field": "INFO.AF_EXAC", "as": "af" }],
    },
  ],
  "encoding": { "color": { "field": "af" } },
}
```

Only records ExAC saw carry `AF_EXAC`, so 113 residues take a value, up to 0.21,
and V600 reads 0.00002; the rest take the no-value row. The legend titles each
by what a residue shows: `ClinVar VCF (features per codon)` and
`ClinVar VCF (max INFO.AF_EXAC per codon)`.

## Worked example: counting only the calls that pass

A callset's FILTER column says which records its caller trusts, and a count
reads every record unless told otherwise. On Dog10K's slice under canine SOD1
(canFam4), 43 of the 45 records under the coding bases fail the callset's VQSR
filter; counting them paints SOD1 as far more variable than the cohort shows.
Count the passing calls alone:

```jsonc
{
  "transform": [
    {
      "type": "lookup",
      "from": {
        "trackId": "dog10k-vcf",
        "filter": [{ "field": "FILTER", "equal": "PASS" }],
      },
      "ops": [{ "op": "count", "as": "passing" }],
    },
  ],
  "encoding": { "color": { "field": "passing" } },
}
```

A VCF record's FILTER reaches the plugin as the string `PASS` when the record
passed, as a list of the filters it failed otherwise
(`["VQSRTrancheSNP99.00to99.90"]`), and not at all when the column is `.`. So
`equal: "PASS"` keeps the passing records, `oneOf: ["PASS", "LowQual"]` also any
record whose failed filters include `LowQual`, and a callset that never applied
filters writes `.` everywhere and passes nothing: the label then says no feature
passed. The legend names the filter, for a track named `Dog10K VCF`:
`Dog10K VCF (features per codon where FILTER = PASS)`.

## Upgrading from 3.0

`alignmentDomain` was a field of the view's own, and is now the column of a
lookup of the `msa` source, which a filter and a mark can read too. A 3.0 color
of `alignmentDomain` lifts to that lookup and draws the alignment's sites as a
mark of its own; [sessions](sessions.md#upgrading-from-30) lists what that
stores and what looks different.

## Upgrading from 2.x

A 2.x color, transform and structure filter read as they did, and nothing here
lifts. What 3.0 adds reads alongside: a filter's protein fields, the fields
`residue` and `position`, and marks with a `filter`. A structure's filter that
names `alphaMissense` or `clinvarPathogenicCount`, which 2.x refused unless the
color named the field too, now adds that field's lookup as the color does. A
structure's `chains` and a mark's `label` lift on load;
[sessions](sessions.md#upgrading-from-2x) lists them.

What looks different: under `moleculeType`, a residue whose type Mol\* cannot
tell paints in the key's `Unknown` color, where 2.x left it the no-value grey
the key had no row for.

## Upgrading from 1.x

A 1.36 flat `color` still loads: the view lifts it to the spelling above when it
reads a session, a launch spec or a `setColor` call, and a `colorScheme` name
becomes its field. A session saved after the upgrade holds the new spelling and
does not load in 1.36.

What the lift converts:

- `{ "field": "track", "trackId", "stat", "scoreField", "filter" }` becomes a
  `lookup` step with `ops: [{ op: stat, field: scoreField, as: 'value' }]` (a
  `count` has no `field`), and the color's `field` is that column, `value`.
- `{ "field": "values", "values" }` becomes a `lookup` step keyed by position,
  `{ type: 'lookup', from: { values } }`, with the column `value`. A list
  becomes the object keyed by 1-based position.
- `scale: "linear"` or `"threshold"` becomes `scale.type`; `domain`, `range`,
  `domainMin`, `domainMax` and `domainMid` move under `scale`; `labels` becomes
  `scale.names`; `title` becomes `legend.title`. A reversed linear (`domainMin`
  above `domainMax`) becomes ordered ends with `reverse: true`.
- `"field": "domain"` becomes `alignmentDomain`.
- `"field": "alphaMissense"` and `"field": "clinvarPathogenicCount"` become a
  lookup of their [named source](#the-lookup-step-a-named-source), whose column
  keeps the field's name, so the color reads as before. 2.x sessions and urls
  naming either field lift the same way, as do the palette menu's entries for
  them:
  - `alphaMissense`:
    `{ from: { source: "alphaMissense" }, ops: [{ op: "mean", field: "score", as: "alphaMissense" }] }`
  - `clinvarPathogenicCount`:
    `{ from: { source: "clinvar", filter: [{ field: "category", oneOf: ["pathogenic", "likely pathogenic"] }] }, ops: [{ op: "distinct", field: "substitution", as: "clinvarPathogenicCount" }] }`

  The step is added only when no step gives a column of that name, and a session
  saved afterwards carries it. A structure's `filter` or a mark naming either
  field adds the same step, so `{ "field": "alphaMissense", "gte": 0.564 }`
  reads with no color at all.

A 1.36 highlighter that codes residues as numbers and cuts them with a threshold
still loads and paints as it did. Rewrite it as the
[highlighter above](#highlight-named-residues), which names the residues, gives
the rest a `default` and needs no codes.

What looks different:

- A linear ramp's open ends follow the data's extremes. 1.36 trimmed them to the
  2nd to 98th percentile of the scores and rounded, so mixed-sign track scores
  move their ends.
- A genome track and session values ramp through viridis. A genome-track
  threshold the dialog writes samples the default ramp in place of red to blue.
- `chain` takes the host's row palette, and `bFactor` ramps through viridis over
  the data, where Mol\* painted its own.
- `residueName` and `secondaryStructure` take Mol\*'s tables without its
  lightness and saturation adjustment, and secondary structure's ligands are
  grey.
- A pLDDT exactly on 50, 70 or 90 takes the band above in 3D.
- A threshold with written cuts loses the preset's interval names.
- Exons are dealt in exon order over the host's row palette and its re-lit laps.
- The key's no-value row reads "(no value)", as the host's keys do, covers only
  mapped residues with no value, and `legend.invalid` renames it (2.x's
  `legend.missingLabel`, which lifts).
- A view's lookup columns may not share a name, and none may take the name of a
  view field.
