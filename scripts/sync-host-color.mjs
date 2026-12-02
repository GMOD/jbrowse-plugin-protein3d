// Copies jbrowse-components' self-contained colour code into
// src/vendor/jbrowse-color, stamped with the host commit it came from. The
// plugin carries this copy rather than importing the host's colour modules at
// runtime, so it paints alike on every host it supports.
//
// Usage:
//   node scripts/sync-host-color.mjs ~/src/jbrowse-components
//   node scripts/sync-host-color.mjs ~/src/jbrowse-components --check
//
// A module that imports nothing is copied whole; from one that does, only the
// named top-level declarations are taken, with the imports they need written
// here, and without the leading comment of those `uncommented` names, which
// speaks of declarations the copy leaves out. --check exits 1 when the copy
// differs from what the checkout gives, ignoring the commit stamp.

import { execFileSync } from 'child_process'
import { createHash } from 'crypto'
import fs from 'fs'
import path from 'path'

import ts from 'typescript'

const OUT = 'src/vendor/jbrowse-color'

const MODULES = [
  { file: 'colorScale.ts', from: 'packages/core/src/util/colorScale.ts' },
  { file: 'colorSchemes.ts', from: 'packages/core/src/util/colorSchemes.ts' },
  { file: 'numericValue.ts', from: 'packages/core/src/util/numericValue.ts' },
  {
    file: 'quantileExtent.ts',
    from: 'packages/core/src/util/quantileExtent.ts',
  },
  {
    file: 'colorRamp.ts',
    from: 'packages/core/src/util/colorRamp.ts',
    imports: ["import type { ColorSchemeName } from './colorSchemes'"],
    names: [
      'ColorRampStop',
      'VIRIDIS_HEX_SPEC',
      'stopsFromHex',
      'VIRIDIS_STOPS',
      'MAGMA_HEX_SPEC',
      'INFERNO_HEX_SPEC',
      'CIVIDIS_HEX_SPEC',
      'FALL_STOPS',
      'JUICEBOX_STOPS',
      'REDS_STOPS',
      'BLUES_STOPS',
      'REDBLUE_STOPS',
      'PURPLEORANGE_STOPS',
      'REDGREYBLUE_STOPS',
      'REDYELLOWBLUE_STOPS',
      'SCHEME_STOPS',
      'EMPTY_EXTENT_DOMAIN',
      'rampDomain',
      'lerp8',
      'sampleColorRamp',
    ],
    exports: ['SCHEME_STOPS'],
  },
  {
    file: 'thresholdScale.ts',
    from: 'packages/core/src/util/thresholdScale.ts',
    imports: ["import { numericValue } from './numericValue'"],
    names: [
      'numericDomain',
      'thresholdCuts',
      'thresholdIndex',
      'thresholdLabels',
    ],
  },
  {
    file: 'convert.ts',
    from: 'packages/core/src/util/color-bits/convert.ts',
  },
  {
    file: 'relight.ts',
    from: 'packages/core/src/util/color/index.ts',
    imports: [
      "import { normalizedRgbOf as cssColorToNormalizedRgb } from '../../ProteinView/color/normalizedRgb'",
      "import * as convert from './convert'",
    ],
    names: [
      'GAMUT_BISECTION_STEPS',
      'GAMUT_EPSILON',
      'oklchToSrgb',
      'inGamut',
      'oklchToHex',
      'relight',
    ],
  },
  {
    file: 'rowPalette.ts',
    from: 'packages/core/src/ui/colors.ts',
    imports: ["import { relight } from './relight'"],
    names: [
      'tableau10',
      'NEUTRALS',
      'PALETTE_LAP_TONES',
      'lapColorAt',
      'rowColorHexes',
      'ROW_MAX_LIGHTNESS',
      'rowPaletteColorAt',
    ],
    exports: ['PALETTE_LAP_TONES', 'lapColorAt', 'ROW_MAX_LIGHTNESS'],
  },
  {
    file: 'categoricalSchemes.ts',
    from: 'packages/core/src/ui/colors.ts',
    imports: [
      "import { PALETTE_LAP_TONES, ROW_MAX_LIGHTNESS, lapColorAt } from './rowPalette'",
      '',
      "import type { CategoricalSchemeName } from './colorScale'",
    ],
    names: [
      'category10',
      'dark2',
      'set2',
      'okabeIto',
      'tolBright',
      'tolMuted',
      'set1Published',
      'hexList',
      'vegaTableau10',
      'vegaTableau20',
      'schemePalettes',
      'schemeLaps',
      'schemeLapColors',
    ],
    exports: ['schemePalettes', 'schemeLapColors'],
    uncommented: ['okabeIto', 'set1Published', 'hexList'],
  },
  {
    file: 'rampMidT.ts',
    from: 'packages/render-core/src/shaders/colorRampLut.js.generated.ts',
    names: ['_clamp', '_max', '_min', 'rampMidT'],
  },
  {
    file: 'rampLutEntries.ts',
    from: 'packages/render-core/src/shaders/colorRampLut.generated.ts',
    names: ['RAMP_LUT_ENTRIES'],
  },
]

function declaredNames(statement) {
  return ts.isVariableStatement(statement)
    ? statement.declarationList.declarations.map(d => d.name.getText())
    : statement.name
      ? [statement.name.getText()]
      : []
}

function extract(source, names, exports = [], uncommented = []) {
  const sourceFile = ts.createSourceFile(
    'module.ts',
    source,
    ts.ScriptTarget.Latest,
    true,
  )
  const byName = new Map()
  for (const statement of sourceFile.statements) {
    const full = statement.getFullText(sourceFile)
    const code = statement.getText(sourceFile)
    for (const name of declaredNames(statement)) {
      byName.set(name, {
        leading: full.slice(0, full.length - code.length).replace(/^\s+/, ''),
        code,
      })
    }
  }
  const missing = names.filter(name => !byName.has(name))
  if (missing.length > 0) {
    throw new Error(`the host no longer declares ${missing.join(', ')}`)
  }
  return names
    .map(name => {
      const { leading, code } = byName.get(name)
      return `${uncommented.includes(name) ? '' : leading}${exports.includes(name) ? 'export ' : ''}${code}`
    })
    .join('\n\n')
}

function vendored(
  host,
  commit,
  { from, names, imports = [], exports, uncommented },
) {
  const source = fs.readFileSync(path.join(host, from), 'utf8')
  const body = names ? extract(source, names, exports, uncommented) : source
  if (!names && /^import /m.test(body)) {
    throw new Error(`${from} imports other host code; name what to take`)
  }
  const content = [
    ...(imports.length > 0 ? [...imports, ''] : []),
    body.trimEnd(),
    '',
  ].join('\n')
  const sha256 = createHash('sha256').update(content).digest('hex')
  return [
    `// Copied by scripts/sync-host-color.mjs from jbrowse-components ${commit}`,
    `// ${from}${names ? ` (${names.join(', ')})` : ''}`,
    `// sha256 ${sha256} of what follows; edit the host and re-sync.`,
    '',
    content,
  ].join('\n')
}

function unstamped(text) {
  return text.replace(/^\/\/ Copied by .*\n/, '')
}

const [host, flag] = process.argv.slice(2)
if (!host) {
  console.error(
    'usage: node scripts/sync-host-color.mjs <host checkout> [--check]',
  )
  process.exit(2)
}
const commit = execFileSync('git', ['-C', host, 'rev-parse', 'HEAD'], {
  encoding: 'utf8',
}).trim()
fs.mkdirSync(OUT, { recursive: true })
let drifted = 0
for (const module of MODULES) {
  const target = path.join(OUT, module.file)
  const text = vendored(host, commit, module)
  if (flag === '--check') {
    const current = fs.existsSync(target) ? fs.readFileSync(target, 'utf8') : ''
    if (unstamped(current) !== unstamped(text)) {
      console.error(`${target} differs from ${module.from} at ${commit}`)
      drifted++
    }
  } else {
    fs.writeFileSync(target, text)
  }
}
process.exit(drifted > 0 ? 1 : 0)
