// Writes schema/*.schema.json and schema/*.md from the types of the ProteinView
// snapshot, its input forms and its session-spec launch.

import { formatter, writeFiles } from '@jbrowse/autogen'
import {
  generateSchemas,
  schemaMarkdown,
} from '@jbrowse/autogen/snapshot-schema'

import type { JsonSchema } from '@jbrowse/autogen/snapshot-schema'

const generated = generateSchemas('tsconfig.json', [
  {
    name: 'ProteinView',
    file: 'src/ProteinView/model.ts',
    typeName: 'JBrowsePluginProteinViewStateModel',
    member: 'CreationType',
    title: 'ProteinView snapshot',
    description:
      'A snapshot of the ProteinView model as the view writes it: a view in a saved session, a `defaultSession` or a deflated `session=` URL. docs/sessions.md describes it, and ProteinViewSpec.md lists the input forms a hand-written session may also use.',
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
  },
])

// A launch member that is a view setting reads as the snapshot's member of
// the same name does: its description and default come from the model's doc
// comment, written once there
const view = generated.find(entry => entry.target.name === 'ProteinView')
const launch = generated.find(
  entry => entry.target.name === 'ProteinViewLaunch',
)
const viewMembers: Record<string, JsonSchema> = view?.schema.properties ?? {}
const launchMembers: Record<string, JsonSchema> =
  launch?.schema.properties ?? {}
for (const [name, member] of Object.entries(launchMembers)) {
  const from = viewMembers[name]
  if (from && member.description === undefined) {
    launchMembers[name] = {
      ...(from.description === undefined
        ? {}
        : { description: from.description }),
      ...member,
      ...('default' in from ? { default: from.default } : {}),
    }
  }
}

// The core type asks every subfeature for a refName, and a transcript's CDS rows
// take their transcript's here: the mapping reads the parent's alone
for (const { schema } of generated) {
  const subfeature = schema.$defs?.SimpleFeatureSerializedNoId
  if (subfeature?.required) {
    subfeature.required = subfeature.required.filter(name => name !== 'refName')
  }
}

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
