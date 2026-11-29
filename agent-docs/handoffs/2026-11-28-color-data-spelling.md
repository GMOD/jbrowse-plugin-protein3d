# protein3d: where a colour's data comes from, in Vega-Lite terms

Decided already (owner): the protein view's colour is `encoding: { color }`, the
host's channel (`@jbrowse/core/util/colorScale.ts` `ColorSlots`), full Vega-Lite
terms, one painter, the 1.36 flat object lifted on load.

Open: the 1.36 data members. Today (docs/per-residue-values.md):

```json
{ "color": { "field": "track", "trackId": "phyloP", "stat": "max",
             "scoreField": "INFO.AF", "filter": [{ "field": "FILTER", "equal": "PASS" }],
             "range": [...] } }
{ "color": { "field": "values", "values": { "248": -2.1 } } }
```

`field: 'track'` reads a genome track's features under each residue's codon:
`stat` mean/max/min of their `score` (or `scoreField`), or `count`; `filter`
keeps features passing predicates (the view's structure `filter` grammar,
Vega-Lite field predicates). `field: 'values'` reads numbers the session gives
per transcript residue.

## Proposal

The residue is the row. Its own columns are the structure fields (`chain`,
`structure`, `residueName`, `secondaryStructure`, `moleculeType`, `plddt`,
`bFactor`, `hydrophobicity`, `alphaMissense`, `clinvarPathogenicCount`, `exon`,
`mappedChain`, `alignmentDomain`). A colour may read one of two joined sources,
named under `data`, as namespaced columns:

```json
{
  "data": { "track": { "trackId": "phyloP", "filter": [{ "field": "FILTER", "equal": "PASS" }] } },
  "encoding": { "color": { "field": "track.INFO.AF", "aggregate": "max",
                            "scale": { "type": "linear", "scheme": "viridis" } } }
}
{
  "data": { "values": { "248": -2.1, "273": -1.8 } },
  "encoding": { "color": { "field": "value" } }
}
{ "data": { "track": { "trackId": "clinvar" } },
  "encoding": { "color": { "aggregate": "count" } } }
```

- `data.track`: the genome track joined to each residue's codon, with `filter`
  (Vega-Lite predicates, ADR-238's list) over its features.
- `field: 'track.<feature field>'` reads that field of the features under a
  codon (`track.score` the default spelling of 1.36's bare `track`), named as
  jbrowse-components' displays name feature fields (`INFO.AF`).
- `aggregate`: Vega-Lite's channel member, `mean` (default) | `max` | `min` |
  `count`; `count` takes no field, as in Vega-Lite.
- `data.values` / `field: 'value'`: numbers keyed by 1-based transcript residue
  (list or object), as 1.36's `values`.
- Lift: `{field:'track', trackId, stat, scoreField, filter, ...scale}` →
  `data.track: {trackId, filter}`,
  `encoding.color: {field: 'track.' + (scoreField ?? 'score'), aggregate: stat, scale, legend}`
  (`stat: 'count'` → `{aggregate: 'count'}`); `{field:'values', values}` →
  `data.values`, `{field:'value'}`.

## Questions for review

- Is `data` + namespaced `field` + `aggregate` the right Vega-Lite reading, or
  is a `transform: [{ lookup }]` / `joinaggregate` spelling more faithful? Does
  the host already spell a derived or joined table's columns (ADR-238 names
  `junction.reads`, `connection.reads` "by namespace")?
- `data` at the view top level beside `structures` (which are themselves the
  view's data): confusing? Alternatives: `encoding.color.data`, a `lookup`
  member, or `sources`.
- Should one view be able to join several tracks (`data.tracks: {name: {...}}`
  and `field: 'phyloP.score'`), since a later channel may want a second source?
- `field: 'value'` vs `values`.

## Decision after review (Fable, 2026-11-28)

`data` + namespaced field + channel `aggregate` is rejected: Vega-Lite's channel
aggregate reduces the mark's own rows (here residues), the host has no channel
aggregate (it is a transform step, `markEncodingTypes.ts`, `stepOutputs.ts`),
and the host's top-level `data` already means fetch settings. Adopted instead,
in the host's step shape:

```json
{
  "transform": [
    {
      "type": "lookup",
      "from": {
        "trackId": "clinvar",
        "filter": [{ "field": "FILTER", "equal": "PASS" }]
      },
      "ops": [
        { "op": "max", "field": "INFO.AF", "as": "af" },
        { "op": "count", "as": "variants" }
      ]
    },
    {
      "type": "lookup",
      "from": {
        "values": [{ "position": 248, "dms": -2.1 }],
        "key": "position"
      },
      "fields": ["dms"]
    }
  ],
  "encoding": {
    "color": {
      "field": "af",
      "scale": { "type": "linear", "scheme": "viridis" }
    }
  }
}
```

- A lookup joins a genome track's features under each residue's codon (`ops`,
  host aggregate-op shape, output `as`, else `<op>_<field>` / `count`), or
  session rows keyed by transcript position (`fields`). Feature fields stay bare
  inside the step (`INFO.AF`, `FILTER`), as host displays name them. Joined
  columns are ordinary residue fields for any channel and for the structure
  `filter`.
- Several sources: one step each.
- Key name: not `residue` (that is the author residue number in the structure
  filter); `position` = 1-based transcript position.
- Lift 1.36: `{field:'track', trackId, stat, scoreField, filter}` → one lookup
  with `ops: [{op: stat ?? 'mean', field: scoreField ?? 'score'}]`,
  `color.field` = host default output name; `{field:'values', values}` → the
  keyed map `{ from: { values } }` with `color.field: 'value'` (the map names
  its column with `as`, rows list `fields`; see the grammar handoff).
- A list-valued field reduces to its highest entry under `op`, as today;
  documented on the step.
- Host fix to propose: the same `lookup` step on the mark display.
