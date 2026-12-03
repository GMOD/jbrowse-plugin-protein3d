// Writes docs/models/<Model>.md from the #stateModel, #property, #volatile,
// #getter, #method and #action doc comments in src. A copy of react-msaview's
// packages/lib/docgen/generateStateModelDocs.ts with this repo's links and
// output directory. `--check` writes nothing and fails on a stale page.
//
//   pnpm statedocs
//   pnpm statedocs:check

import { execFileSync } from 'child_process'
import fs from 'fs'
import path from 'path'

import {
  codeBlock,
  exampleSection,
  extractWithComment,
  getAllFiles,
  overviewSection,
  parseTaggedComment,
  removeComments,
  section,
  stripComposedBlock,
} from './util.ts'

import type { ComposedRef, Example, ExtractedNode } from './util.ts'

interface Member {
  name: string
  docs: string
  examples: Example[]
  code: string
  signature: string
}
interface ModelHeader {
  name: string
  id: string
  docs: string
  examples: Example[]
  selfDeclId?: string
  composedOf: ComposedRef[]
}
interface StateModel {
  header?: ModelHeader
  properties: Member[]
  volatiles: Member[]
  getters: Member[]
  methods: Member[]
  actions: Member[]
  filename: string
}
type ModelWithHeader = StateModel & { header: ModelHeader }
interface Ancestor {
  model: ModelWithHeader
}
interface ModelIndex {
  byDeclId: Map<string, ModelWithHeader>
  bySlug: Map<string, ModelWithHeader>
}

function slug(name: string) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

function buildMember(obj: ExtractedNode): Member {
  const { name, docs, examples } = parseTaggedComment(
    obj.comment,
    obj.type,
    obj.name,
  )
  return {
    name,
    docs,
    examples,
    code: removeComments(obj.node),
    signature: obj.signature,
  }
}

function generateStateModelDocs(files: string[]) {
  const cwd = `${process.cwd()}/`
  const byFile: Record<string, StateModel> = {}
  extractWithComment(files, (obj: ExtractedNode) => {
    const fn = obj.filename
    byFile[fn] ??= {
      properties: [],
      volatiles: [],
      getters: [],
      methods: [],
      actions: [],
      filename: fn.replace(cwd, ''),
    }
    const file = byFile[fn]
    const member = buildMember(obj)

    if (obj.type === 'stateModel') {
      if (file.header && member.name && member.name !== file.header.name) {
        throw new Error(
          `${file.filename}: #stateModel ${file.header.name} and ${member.name} share a file, and the page for one would overwrite the other. Move ${member.name} into its own file.`,
        )
      }
      file.header = {
        name: member.name,
        docs: stripComposedBlock(member.docs),
        examples: member.examples,
        id: slug(member.name),
        selfDeclId: obj.selfDeclId,
        composedOf: obj.composedOf ?? [],
      }
    } else if (obj.type === 'property') {
      file.properties.push(member)
    } else if (obj.type === 'volatile') {
      file.volatiles.push(member)
    } else if (obj.type === 'getter') {
      file.getters.push(member)
    } else if (obj.type === 'method') {
      file.methods.push(member)
    } else {
      file.actions.push(member)
    }
  })
  return byFile
}

// Walk the composition graph transitively, depth-first, deduping by id and
// guarding cycles. Resolves first by declId (robust to aliased imports), then
// falls back to slug matching on the human-readable name.
function collectAncestors(
  model: ModelWithHeader,
  index: ModelIndex,
  seen = new Set<string>(),
): Ancestor[] {
  const out: Ancestor[] = []
  for (const ref of model.header.composedOf) {
    const parent =
      (ref.declId ? index.byDeclId.get(ref.declId) : undefined) ??
      (ref.name ? index.bySlug.get(slug(ref.name)) : undefined)
    if (parent && !seen.has(parent.header.id)) {
      seen.add(parent.header.id)
      out.push({ model: parent })
      out.push(...collectAncestors(parent, index, seen))
    }
  }
  return out
}

const MEMBER_KINDS = [
  { key: 'properties', kind: 'property', label: 'Properties' },
  { key: 'volatiles', kind: 'volatile', label: 'Volatiles' },
  { key: 'getters', kind: 'getter', label: 'Getters' },
  { key: 'methods', kind: 'method', label: 'Methods' },
  { key: 'actions', kind: 'action', label: 'Actions' },
] as const

// GitHub renders these pages, and it slugs `#### getter: fooBar` to
// `getter-foobar`
function memberAnchor(kind: string, name: string) {
  return `${kind}-${name.toLowerCase()}`
}

function pageLink(model: ModelWithHeader, anchor?: string) {
  return `./${model.header.name}.md${anchor ? `#${anchor}` : ''}`
}

// A member the model or a nearer ancestor redeclares is listed once, where it
// is most specific
function inheritedSection(model: ModelWithHeader, ancestors: Ancestor[]) {
  const seen = new Map(
    MEMBER_KINDS.map(({ key }) => [key, new Set(model[key].map(m => m.name))]),
  )
  const blocks = ancestors.flatMap(({ model: ancestor }) => {
    const lines = MEMBER_KINDS.flatMap(({ key, kind, label }) => {
      const names = seen.get(key)!
      const members = ancestor[key].filter(m => !names.has(m.name))
      for (const m of members) {
        names.add(m.name)
      }
      return members.length
        ? [
            `**${label}:** ${members
              .map(
                m =>
                  `[${m.name}](${pageLink(ancestor, memberAnchor(kind, m.name))})`,
              )
              .join(', ')}`,
          ]
        : []
    })
    return lines.length
      ? [
          section(
            `### From [${ancestor.header.name}](${pageLink(ancestor)})`,
            ...lines,
          ),
        ]
      : []
  })
  return blocks.length
    ? section(
        '## Inherited members',
        'This model composes the ones below. Each member links to its docs on the page that declares it.',
        ...blocks,
      )
    : ''
}

function memberSection(
  modelName: string,
  { kind, label }: (typeof MEMBER_KINDS)[number],
  members: Member[],
  renderBody: (m: Member) => string,
) {
  return members.length
    ? section(
        `### ${modelName} - ${label}`,
        ...members
          .toSorted((a, b) => a.name.localeCompare(b.name))
          .map(m =>
            section(
              `#### ${kind}: ${m.name}`,
              m.docs,
              renderBody(m),
              exampleSection(m.examples, '**Example:**'),
            ),
          ),
      )
    : ''
}

// A property or volatile reads best as the line that declares it:
// `stripDefault(types.number, 1)` says more than `IOptionalIType<ISimpleType<
// number>, [undefined]>`, and it does not change when @jbrowse/core does
const MEMBER_BODY: Record<
  (typeof MEMBER_KINDS)[number]['key'],
  (m: Member) => string
> = {
  properties: m => codeBlock(m.code),
  volatiles: m => codeBlock(m.code),
  getters: m => codeBlock(`${m.name}: ${m.signature}`),
  methods: m => codeBlock(`${m.name}: ${m.signature}`),
  actions: m => codeBlock(`${m.name}: ${m.signature}`),
}

function renderModel(model: ModelWithHeader, ancestors: Ancestor[]): string {
  const { header, filename } = model
  const sections = section(
    ...MEMBER_KINDS.map(k =>
      memberSection(header.name, k, model[k.key], MEMBER_BODY[k.key]),
    ),
  )

  return `---
id: ${header.id}
title: ${header.name}
---

Note: this document is automatically generated from @jbrowse/mobx-state-tree
objects in our source code.

## Links

- [Source code](https://github.com/GMOD/jbrowse-plugin-protein3d/blob/main/${filename})
- [Sessions](../sessions.md) — the snapshot a saved session holds
- [Launching](../launching.md) — the session-spec arguments
- [Snapshot schema](../../schema/ProteinView.md) — every snapshot member with its type and default

${section(exampleSection(header.examples), overviewSection(header.docs, inheritedSection(model, ancestors), sections))}
`
}

function formatted(file: string, content: string) {
  return execFileSync(
    path.resolve('node_modules/.bin/oxfmt'),
    [`--stdin-filepath=${file}`],
    { input: content, encoding: 'utf8' },
  )
}

async function main() {
  const dir = 'docs/models'
  const models = generateStateModelDocs(await getAllFiles())
  const withHeader = Object.values(models).filter((m): m is ModelWithHeader =>
    Boolean(m.header),
  )
  const index: ModelIndex = {
    byDeclId: new Map(
      withHeader.flatMap(m =>
        m.header.selfDeclId ? [[m.header.selfDeclId, m] as const] : [],
      ),
    ),
    bySlug: new Map(withHeader.map(m => [m.header.id, m] as const)),
  }
  const pages = new Map(
    withHeader.map(model => {
      const file = `${dir}/${model.header.name}.md`
      return [
        file,
        formatted(file, renderModel(model, collectAncestors(model, index))),
      ] as const
    }),
  )
  const existing = fs.existsSync(dir)
    ? fs
        .readdirSync(dir)
        .filter(file => file.endsWith('.md'))
        .map(file => `${dir}/${file}`)
    : []
  if (process.argv.includes('--check')) {
    const stale = [
      ...[...pages].filter(
        ([file, content]) =>
          !fs.existsSync(file) || fs.readFileSync(file, 'utf8') !== content,
      ),
      ...existing.filter(file => !pages.has(file)).map(file => [file] as const),
    ]
    for (const [file] of stale) {
      console.error(`${file} is stale: run \`pnpm statedocs\``)
    }
    process.exitCode = stale.length > 0 ? 1 : 0
  } else {
    fs.mkdirSync(dir, { recursive: true })
    for (const file of existing.filter(file => !pages.has(file))) {
      fs.rmSync(file)
    }
    for (const [file, content] of pages) {
      fs.writeFileSync(file, content)
      console.log(file)
    }
  }
}

// eslint-disable-next-line @typescript-eslint/no-floating-promises
main()
