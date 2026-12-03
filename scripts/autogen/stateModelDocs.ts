// Writes docs/models/<Model>.md from the #stateModel, #property, #volatile,
// #getter, #method and #action doc comments in src.

import { formatter, writeFiles } from '@jbrowse/autogen'
import { gitFiles, stateModelPages } from '@jbrowse/autogen/state-model-docs'

writeFiles(
  stateModelPages({
    files: gitFiles('src'),
    outDir: 'docs/models',
    sourceUrl: file =>
      `https://github.com/GMOD/jbrowse-plugin-protein3d/blob/main/${file}`,
    links: [
      '- [Sessions](../sessions.md) — the snapshot a saved session holds',
      '- [Launching](../launching.md) — the session-spec arguments',
      '- [Snapshot schema](../../schema/ProteinView.md) — every snapshot member with its type and default',
    ],
  }).map(formatter('node_modules/.bin/oxfmt')),
  { prune: { dir: 'docs/models', extension: '.md' } },
)
