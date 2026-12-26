import { readFileSync, readdirSync } from 'node:fs'

import { expect, test } from 'vitest'

import { normalizeAnnotationLaunch } from '../src/LaunchProteinViewExtensionPoint/normalizeAnnotationLaunch'
import { normalizeLaunch } from '../src/LaunchProteinViewExtensionPoint/normalizeLaunch'
import { MENU_FIELDS } from '../src/ProteinView/color/presets'
import { SOURCE_COLORS } from '../src/ProteinView/color/sources'

const read = (file: string) => readFileSync(file, 'utf8')
const sorted = (names: Iterable<string>) => [...new Set(names)].toSorted()

const section = (page: string, heading: string) =>
  page.split(`\n${heading}\n`)[1]?.split(/\n#{2,3} /)[0] ?? ''

const rowNames = (text: string) =>
  [...text.matchAll(/^\| `(\w+)`/gm)].map(([, name = '']) => name)

interface Schema {
  properties: Record<string, { deprecated?: boolean }>
}
interface Package {
  scripts: Record<string, string>
}

test('the Arguments table in docs/launching.md has a row for every argument the launch schema takes in its current spelling, and for no other', () => {
  const schema: Schema = JSON.parse(
    read('schema/ProteinViewLaunch.schema.json'),
  )
  expect(
    sorted(rowNames(section(read('docs/launching.md'), '### Arguments'))),
  ).toEqual(
    sorted(
      Object.entries(schema.properties)
        .filter(([key, property]) => key !== 'type' && !property.deprecated)
        .map(([key]) => key),
    ),
  )
})

test('every pnpm command DEVELOPING.md names is a script of package.json', () => {
  const { scripts }: Package = JSON.parse(read('package.json'))
  const builtIn = new Set(['install', 'version', 'vitest'])
  expect(
    sorted(
      [...read('DEVELOPING.md').matchAll(/pnpm ([a-z][\w:-]*)/g)].map(
        ([, script = '']) => script,
      ),
    ).filter(script => !builtIn.has(script) && !(script in scripts)),
  ).toEqual([])
})

test('docs/ holds five hand-written pages or fewer, each linked from the README', () => {
  const pages = readdirSync('docs').filter(file => file.endsWith('.md'))
  const readme = read('README.md')
  expect(pages.length).toBeLessThanOrEqual(5)
  expect(pages.filter(page => !readme.includes(`(docs/${page})`))).toEqual([])
})

test('the Color by table in docs/launching.md has a row for every field of the color menu, and for no other', () => {
  expect(
    sorted(
      rowNames(
        section(read('docs/launching.md'), '### `encoding` and `transform`'),
      ).filter(name => name !== 'field'),
    ),
  ).toEqual(
    sorted(
      [...MENU_FIELDS, ...Object.keys(SOURCE_COLORS)].filter(
        field => field !== 'alignmentSite',
      ),
    ),
  )
})

test('every session spec link in docs/launching.md is one its launch takes without a warning', () => {
  const views = [
    ...read('docs/launching.md').matchAll(/&session=spec-(\{.*\})$/gm),
  ].flatMap(([, spec = '']) => {
    const parsed: { views: { type: string }[] } = JSON.parse(spec)
    return parsed.views
  })
  expect(views.length).toBeGreaterThan(5)
  for (const { type, ...launch } of views) {
    const { warnings, ...rest } =
      type === 'ProteinAnnotationView'
        ? normalizeAnnotationLaunch(launch)
        : normalizeLaunch(launch)
    expect(rest).not.toHaveProperty('error')
    expect(warnings).toEqual([])
  }
})
