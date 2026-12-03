// Writes schema/jbrowse-plugin-protein3d.manifest.json, the types the built
// bundle registers and their config slots, with jbrowse-components'
// scripts/generateConfigManifest.ts. `jbrowse validate config.json
// --plugin-manifest schema/jbrowse-plugin-protein3d.manifest.json` checks a
// config against it.
//
//   pnpm build
//   pnpm schema:manifest

import { homedir } from 'node:os'
import { join } from 'node:path'

import { formatter, writeFiles } from '@jbrowse/autogen'
import { configManifest } from '@jbrowse/autogen/config-manifest'

writeFiles([
  formatter('node_modules/.bin/oxfmt')(
    configManifest({
      bundle: 'dist/jbrowse-plugin-protein3d.esm.js',
      out: 'schema/jbrowse-plugin-protein3d.manifest.json',
      jbrowseComponents:
        process.env.JBROWSE_COMPONENTS ??
        join(homedir(), 'src/jbrowse-components'),
    }),
  ),
])
