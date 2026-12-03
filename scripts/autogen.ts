// Regenerates schema/ and docs/models from the source; `--check` writes
// nothing and fails on a stale file.
//
//   pnpm autogen
//   pnpm autogen --check

import { runAutogen } from '@jbrowse/autogen'

runAutogen([
  {
    name: 'schema',
    argv: ['node', '--experimental-strip-types', 'scripts/autogen/schema.ts'],
  },
  {
    name: 'state-model docs',
    argv: [
      'node',
      '--experimental-strip-types',
      'scripts/autogen/stateModelDocs.ts',
    ],
  },
])
