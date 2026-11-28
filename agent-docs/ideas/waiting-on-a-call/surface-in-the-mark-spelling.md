---
name: surface-in-the-mark-spelling
description:
  The view's colour speaks the host's encoding.color since 2.0; `surface: {
  opacity }` is the last flat member. Converting it needs a call on the
  spelling, since Vega-Lite writes a constant opacity as a mark property.
---

Since 2.0 the view's colour is `encoding: { color }` and its marks are
`{ site, mark, encoding: { color: { value } } }`. The translucent surface is
still `surface: { opacity }` (`src/ProteinView/surface.ts`).

Two spellings fit the grammar:

- `surface: { encoding: { opacity: { value: 0.45 } } }`, as the marks write a
  constant colour; uniform with the marks, verbose for one number.
- `surface: { mark: { type: 'surface', opacity: 0.45 } }`, Vega-Lite's mark
  property for a constant; shorter, but the host's mark display would need to
  read mark-level opacity for the two to stay one grammar.

None of our own sessions (jbrowse-components website specs, apollo-reviewers)
write `surface`, so a later major can convert it with a one-line lift.

Waiting on Colin's call on the spelling.
