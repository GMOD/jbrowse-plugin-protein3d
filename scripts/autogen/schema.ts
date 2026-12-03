// Writes schema/*.schema.json and schema/*.md from the types of the ProteinView
// snapshot, its input forms and its session-spec launch.

import { formatter, writeFiles } from '@jbrowse/autogen'
import {
  generateSchemas,
  schemaMarkdown,
} from '@jbrowse/autogen/snapshot-schema'

const retiredColor = {
  color:
    'A 1.36 flat color: the view reads it into `encoding.color` and `transform` on load (src/ProteinView/color/liftColor.ts). Write `encoding`.',
  colorScheme:
    'A 2.x scheme name: the view reads it into `encoding.color` on load (src/ProteinView/color/liftColor.ts). Write `encoding`.',
}

const generated = generateSchemas('tsconfig.json', [
  {
    name: 'ProteinView',
    file: 'src/ProteinView/model.ts',
    typeName: 'JBrowsePluginProteinViewStateModel',
    member: 'CreationType',
    title: 'ProteinView snapshot',
    description:
      'A snapshot of the ProteinView model as the view writes it: a view in a saved session, a `defaultSession` or a deflated `session=` URL. docs/sessions.md describes it, and ProteinViewSpec.md lists the input forms a hand-written session may also use.',
    retiredKeys: retiredColor,
  },
  {
    name: 'ProteinViewSpec',
    file: 'src/ProteinView/proteinViewSpec.ts',
    typeName: 'ProteinViewSpec',
    title: 'ProteinView spec',
    description:
      "A ProteinView as a person or a page writes it: the snapshot with the input forms every input reads, such as `silhouettes: true` and a bare number for a mark's `size`. A saved session, `addStructure`, `applyFigure` and `proteinViewSnapshot` all read it. A snapshot is also a valid spec.",
    extends: 'ProteinView',
  },
  {
    name: 'ProteinViewLaunch',
    file: 'src/LaunchProteinViewExtensionPoint/launchProteinView.ts',
    typeName: 'LaunchArgs',
    title: 'ProteinView launch',
    description:
      'A `ProteinView` entry of a JBrowse session spec (`session=spec-{"views":[...]}`), which the `LaunchView-ProteinView` extension point resolves: `gene`, `uniprotId`, `pdbId` and `transcriptId` become a structure url, a transcript feature and an alignment sequence before the view exists. docs/launching.md describes every argument.',
    omit: ['session'],
    constants: { type: 'ProteinView' },
    retiredKeys: retiredColor,
  },
])

const format = formatter('node_modules/.bin/oxfmt')

writeFiles(
  generated.flatMap(entry => [
    format({
      file: `schema/${entry.target.name}.schema.json`,
      content: `${JSON.stringify(entry.schema, null, 2)}\n`,
    }),
    format({
      file: `schema/${entry.target.name}.md`,
      content: schemaMarkdown(
        entry,
        'pnpm autogen',
        generated.find(base => base.target.name === entry.target.extends),
      ),
    }),
  ]),
)
