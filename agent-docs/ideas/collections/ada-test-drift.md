---
name: ada-test-drift
description:
  Where a run on ada differs from the laptop: a stray mutative `rawReturn()`
  line on stderr, and five dialog captures it rewrites at about 1.5 %.
---

- **ada prints a mutative `rawReturn()` line** on stderr in
  `structurePipeline.test.ts` and `residueMarks.test.ts`, on clean `main` too,
  and the laptop does not. The root `CLAUDE.md` calls a stray console line a
  finding; nobody has looked at why the two machines differ.
- **The reference PNGs are from two machines.** `09` and `10` were reshot on
  ada. A full run there rewrites `05`, `11`, `16`, `18` and `20` at about 1.5 %
  each (2026-12-06), so a reshot capture says which machine took it.
