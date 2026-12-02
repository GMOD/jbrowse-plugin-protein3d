import { expect, test } from 'vitest'

import { columnNamesOf, settingRefusals } from './color/setting'
import {
  checkedFigure,
  checkedStoredFigure,
  distanceProblems,
  liftSurface,
  markProblems,
  readableLayers,
  surfaceProblems,
} from './markProblems'
import { drawnSurface } from './surface'

test('a partner chain drawn as its own cartoon passes', () => {
  expect(
    markProblems(
      [
        {
          site: 'G:*',
          mark: 'cartoon',
          encoding: { color: { value: '#2e9e6b' } },
        },
        { site: 'A:1101', mark: 'spheres' },
      ],
      [{ filter: [{ field: 'chain', oneOf: ['B'] }] }],
    ),
  ).toEqual([])
})

test('the spelling 1.24 read is migrated to the encoding spelling', () => {
  expect(
    checkedFigure(
      {
        marks: [{ site: 'A:220', style: 'sticks', color: '#d1007a' }],
        distances: [{ a: 'A:46', b: 'A:80', color: '#111111' }],
      },
      [{}],
    ),
  ).toEqual({
    marks: [
      {
        site: 'A:220',
        mark: 'sticks',
        encoding: { color: { value: '#d1007a' } },
      },
    ],
    distances: [
      { a: 'A:46', b: 'A:80', encoding: { color: { value: '#111111' } } },
    ],
  })
})

test("a mark's 1.24 string color joins an encoding that has no color, and is refused beside one that does", () => {
  expect(
    checkedFigure(
      {
        marks: [
          {
            site: 'A:78',
            color: '#d62728',
            encoding: { size: { value: 0.5 } },
          },
        ],
      },
      [{}],
    ),
  ).toEqual({
    marks: [
      {
        site: 'A:78',
        encoding: { size: { value: 0.5 }, color: { value: '#d62728' } },
      },
    ],
  })
  expect(() =>
    checkedFigure(
      {
        marks: [
          {
            site: 'A:79',
            color: '#d62728',
            encoding: { color: { value: '#1f77b4' } },
          },
        ],
      },
      [{}],
    ),
  ).toThrow("marks[0].color is now encoding: { color: { value: '#2e9e6b' } }")
})

test("a distance's 1.24 string color joins an encoding that has no color", () => {
  expect(
    checkedFigure(
      {
        distances: [
          {
            a: 'A:46',
            b: 'A:80',
            color: '#111111',
            encoding: { strokeWidth: { value: 2 } },
          },
        ],
      },
      [{}],
    ),
  ).toEqual({
    distances: [
      {
        a: 'A:46',
        b: 'A:80',
        encoding: { strokeWidth: { value: 2 }, color: { value: '#111111' } },
      },
    ],
  })
})

test('a color that is not a string is left for the check to name', () => {
  expect(
    markProblems([{ site: 'A:1', color: { value: '#d1007a' } }], [{}]),
  ).toEqual(["marks[0].color is now encoding: { color: { value: '#2e9e6b' } }"])
})

test('a site, mark or color that does not parse is named', () => {
  expect(
    markProblems(
      [
        { site: 'not a site!', mark: { type: 'cartoon' } },
        { site: 'A:12', encoding: { color: { value: 'not a color' } } },
      ],
      [{}],
    ),
  ).toEqual([
    'marks[0].site is a site such as A:248, A:248@NH2, MOV or G:*, not not a site!',
    'marks[0].mark is one of spheres, sticks, cartoon, text, not {"type":"cartoon"}',
    'marks[1].encoding.color.value is a CSS color, not "not a color"',
  ])
})

test('a cartoon over a chain the structure already draws is refused', () => {
  const mark = { site: 'G:*', mark: 'cartoon' }
  const message =
    'marks[0] draws chain G as a cartoon over the one the structure draws; list the other chains in chains'
  const drawing = (...chains: string[]) => [
    { filter: [{ field: 'chain', oneOf: chains }] },
  ]
  expect(markProblems([mark], drawing('B', 'G'))).toEqual([message])
  expect(markProblems([mark], [{}])).toEqual([message])
  expect(markProblems([mark], drawing('B'))).toEqual([])
  expect(
    markProblems(
      [mark],
      [
        {
          filter: [
            { field: 'chain', oneOf: ['B', 'G'] },
            { field: 'chain', equal: 'B' },
          ],
        },
      ],
    ),
  ).toEqual([])
  // a filtered structure draws part of G, so a cartoon of the whole chain
  // adds the rest rather than covering it
  expect(
    markProblems(
      [mark],
      [
        {
          filter: [
            { field: 'chain', oneOf: ['G'] },
            { field: 'residue', lte: 184 },
          ],
        },
      ],
    ),
  ).toEqual([])
})

test('a saved session draws a cartoon over a chain its chain predicate draws whole, as 2.x did', () => {
  const marks = [{ site: 'G:*', mark: 'cartoon' }]
  const structures = [{ filter: [{ field: 'chain', equal: 'G' }] }]
  expect(checkedStoredFigure({ marks }, structures)).toEqual({ marks })
  expect(() => checkedFigure({ marks }, structures)).toThrow(
    'marks[0] draws chain G as a cartoon over the one the structure draws',
  )
})

test('checkedFigure throws every problem at once', () => {
  expect(() =>
    checkedFigure(
      {
        marks: [{ site: 'A:1', style: 'balls' }],
        distances: [{ a: 'A:1', b: '??' }],
      },
      [{}],
    ),
  ).toThrow(
    'marks[0].mark is one of spheres, sticks, cartoon, text, not "balls"; distances[0].b is a site such as A:248, A:248@NH2, MOV or G:*, not ??',
  )
})

test('a distance needs both sites', () => {
  expect(distanceProblems([{ a: 'A:46@NZ' }], [{}])).toEqual([
    'distances[0].b is a site such as A:248, A:248@NH2, MOV or G:*, not undefined',
  ])
})

test('a mark or distance on a structure the view does not have is refused', () => {
  const structures = [{}, {}]
  expect(
    markProblems(
      [
        { site: 'A:1', structure: 1 },
        { site: 'A:1', structure: 2 },
        { site: 'A:1', structure: 0.5 },
      ],
      structures,
    ),
  ).toEqual([
    "marks[1].structure is the index of one of the view's 2 structures, not 2",
    "marks[2].structure is the index of one of the view's 2 structures, not 0.5",
  ])
  expect(
    distanceProblems(
      [
        { a: 'A:1', b: 'A:2', structure: 1 },
        { a: 'A:1', b: 'A:2', structure: '1' },
      ],
      structures,
    ),
  ).toEqual([
    `distances[1].structure is the index of one of the view's 2 structures, not "1"`,
  ])
})

test('a saved session drops a mark or distance past its structures, and refuses one that is no index', () => {
  const structures = [{}, {}]
  expect(
    checkedStoredFigure(
      {
        marks: [
          { site: 'A:1', structure: 0 },
          { site: 'A:2', structure: 2 },
        ],
        distances: [{ a: 'A:1', b: 'A:2', structure: 3 }],
      },
      structures,
    ),
  ).toEqual({ marks: [{ site: 'A:1', structure: 0 }], distances: [] })
  expect(() =>
    checkedStoredFigure(
      { marks: [{ site: 'A:1', structure: '0' }] },
      structures,
    ),
  ).toThrow(
    `marks[0].structure is the index of one of the view's 2 structures, not "0"`,
  )
})

const TEXT_EXAMPLE =
  "{ site: 'A:*', mark: 'text', encoding: { text: { value: 'VHL' } } }"

test('a text mark writes its encoding.text, in its color and size', () => {
  expect(
    markProblems(
      [
        {
          site: 'A:*',
          mark: 'text',
          encoding: {
            text: { value: 'VHL' },
            color: { value: '#d62728', legend: { title: 'VHL' } },
            size: { value: 2 },
          },
        },
      ],
      [{}],
    ),
  ).toEqual([])
})

test('a text mark needs its text, and a geometry mark writes none', () => {
  expect(
    markProblems(
      [
        { site: 'A:*', mark: 'text' },
        { site: 'A:*', mark: 'text', encoding: { text: { value: ' ' } } },
        { site: 'A:*', mark: 'text', encoding: { text: 'VHL' } },
        {
          site: 'A:*',
          mark: 'text',
          encoding: { text: { value: 'VHL', field: 'gene' } },
        },
        { site: 'A:1', mark: 'sticks', encoding: { text: { value: 'x' } } },
        { site: 'A:1', encoding: { text: { value: 'x' } } },
      ],
      [{}],
    ),
  ).toEqual([
    `marks[0] is a text mark with no encoding.text: write its text as ${TEXT_EXAMPLE}`,
    'marks[1].encoding.text.value is the text to write, not " "',
    "marks[2].encoding.text is an object such as { value: 'VHL' }",
    'marks[3].encoding.text.field is not a member of a text, which takes a value',
    `marks[4].encoding.text is refused: a sticks mark writes no text; add a text mark at the same site, such as ${TEXT_EXAMPLE}`,
    `marks[5].encoding.text is refused: a spheres mark writes no text; add a text mark at the same site, such as ${TEXT_EXAMPLE}`,
  ])
})

test('a 2.x label and legend lift to the text mark and the key title they are, and a round trip is stable', () => {
  const lifted = checkedStoredFigure(
    {
      marks: [
        {
          site: 'A:*',
          mark: 'none',
          label: 'VHL',
          legend: 'VHL',
          encoding: { color: { value: '#1f77b4' } },
        },
        {
          site: 'B:12',
          structure: 1,
          mark: 'spheres',
          label: 'G12',
          legend: 'hotspot',
          encoding: { color: { value: '#d62728' }, size: { value: 0.5 } },
        },
        { site: 'B:61', mark: 'sticks' },
      ],
    },
    [{}, {}],
  )
  expect(lifted).toEqual({
    marks: [
      {
        site: 'A:*',
        mark: 'text',
        encoding: {
          text: { value: 'VHL' },
          color: { value: '#1f77b4', legend: { title: 'VHL' } },
        },
      },
      {
        site: 'B:12',
        structure: 1,
        mark: 'spheres',
        encoding: {
          color: { value: '#d62728', legend: { title: 'hotspot' } },
          size: { value: 0.5 },
        },
      },
      { site: 'B:61', mark: 'sticks' },
      {
        site: 'B:12',
        structure: 1,
        mark: 'text',
        encoding: { text: { value: 'G12' }, color: { value: '#d62728' } },
      },
    ],
  })
  expect(checkedFigure(lifted, [{}, {}])).toEqual(lifted)
  expect(checkedStoredFigure(lifted, [{}, {}])).toEqual(lifted)
})

test('applyFigure refuses a none mark with no label, and a label beside a text mark, by name', () => {
  expect(() =>
    checkedFigure({ marks: [{ site: 'A:1', mark: 'none' }] }, [{}]),
  ).toThrow(
    `marks[0].mark is one of spheres, sticks, cartoon, text, not "none": a mark that writes text alone is ${TEXT_EXAMPLE}, and a none mark with no label drew nothing`,
  )
  expect(() =>
    checkedFigure(
      {
        marks: [
          {
            site: 'A:1',
            mark: 'text',
            label: 'x',
            encoding: { text: { value: 'x' } },
          },
        ],
      },
      [{}],
    ),
  ).toThrow(
    `marks[0].label is now a text mark at the same site, such as ${TEXT_EXAMPLE}, not "x"`,
  )
})

test('a saved session drops a none mark with no label, which drew nothing', () => {
  expect(
    checkedStoredFigure(
      {
        marks: [
          { site: 'A:1', mark: 'none' },
          { site: 'A:2', style: 'none', label: '' },
          { site: 'A:3', mark: 'sticks' },
        ],
      },
      [{}],
    ),
  ).toEqual({ marks: [{ site: 'A:3', mark: 'sticks' }] })
})

test('a constant color titles its key with legend.title alone, and applyFigure refuses the 2.x legend by name', () => {
  expect(
    markProblems(
      [
        {
          site: 'A:57',
          encoding: {
            color: { value: '#d62728', legend: { title: 'active site' } },
          },
        },
        {
          site: 'A:58',
          encoding: {
            color: {
              value: '#d62728',
              legend: { title: ' ', missingLabel: 'none', descending: true },
            },
          },
        },
        {
          site: 'A:59',
          encoding: { color: { value: '#d62728', legend: 'x' } },
        },
        { site: 'A:60', legend: 'active site' },
      ],
      [{}],
    ),
  ).toEqual([
    "marks[1].encoding.color.legend.missingLabel is not a member of a constant color's legend, which takes a title",
    "marks[1].encoding.color.legend.descending is not a member of a constant color's legend, which takes a title",
    'marks[1].encoding.color.legend.title is the text for the key, not " "',
    "marks[2].encoding.color.legend is an object such as { title: 'active site' }",
    'marks[3].legend is now encoding.color.legend: { title: "active site" }, the key\'s title for the mark\'s color',
  ])
  expect(
    distanceProblems(
      [
        {
          a: 'A:1',
          b: 'A:2',
          encoding: { color: { value: '#111111', legend: { title: 'x' } } },
        },
      ],
      [{}],
    ),
  ).toEqual([
    'distances[0].encoding.color.legend is not a member of a constant color, which takes a value',
  ])
})

test('a saved 2.x legend becomes its color’s key title, in the default color where the mark named none', () => {
  expect(
    checkedStoredFigure(
      {
        marks: [
          { site: 'A:57', legend: 'active site' },
          {
            site: 'A:58',
            style: 'sticks',
            color: '#1f77b4',
            legend: 'active site',
          },
        ],
      },
      [{}],
    ),
  ).toEqual({
    marks: [
      {
        site: 'A:57',
        encoding: {
          color: { value: '#f28e2b', legend: { title: 'active site' } },
        },
      },
      {
        site: 'A:58',
        mark: 'sticks',
        encoding: {
          color: { value: '#1f77b4', legend: { title: 'active site' } },
        },
      },
    ],
  })
})

test("a mark's size above 0 and at most 10 passes, and any other is named", () => {
  const sized = (value: unknown) => ({
    site: 'A:1',
    encoding: { color: { value: '#d62728' }, size: { value } },
  })
  const refusal = (i: number, value: string) =>
    `marks[${i}].encoding.size.value is a number above 0 and at most 10, a multiple of the default thickness, not ${value}`
  expect(
    markProblems(
      [
        sized(0.5),
        sized(10),
        sized(0),
        sized(-1),
        sized('0.5'),
        sized(10.5),
        sized(Infinity),
        sized(NaN),
        sized(null),
        { site: 'A:1', encoding: { size: 0.5 } },
        { site: 'A:1', encoding: { size: { value: 0.5, factor: 2 } } },
      ],
      [{}],
    ),
  ).toEqual([
    refusal(2, '0'),
    refusal(3, '-1'),
    refusal(4, '"0.5"'),
    refusal(5, '10.5'),
    refusal(6, 'Infinity'),
    refusal(7, 'NaN'),
    refusal(8, 'null'),
    'marks[9].encoding.size is an object such as { value: 0.5 }',
    'marks[10].encoding.size.factor is not a member of a size, which takes a value',
  ])
})

test("a distance line's strokeWidth is checked the way a mark's size is", () => {
  expect(
    distanceProblems(
      [
        {
          a: 'A:46@NZ',
          b: 'A:80@NZ',
          encoding: { color: { value: '#111111' }, strokeWidth: { value: 2 } },
        },
        { a: 'A:46@NZ', b: 'A:80@NZ', encoding: { strokeWidth: { value: 0 } } },
        { a: 'A:46@NZ', b: 'A:80@NZ', encoding: { strokeWidth: { width: 2 } } },
      ],
      [{}],
    ),
  ).toEqual([
    'distances[1].encoding.strokeWidth.value is a number above 0 and at most 10, a multiple of the default thickness, not 0',
    'distances[2].encoding.strokeWidth.width is not a member of a strokeWidth, which takes a value',
    'distances[2].encoding.strokeWidth.value is a number above 0 and at most 10, a multiple of the default thickness, not undefined',
  ])
})

test('checkedFigure refuses a mark size that is not above 0', () => {
  expect(() =>
    checkedFigure(
      { marks: [{ site: 'A:78', encoding: { size: { value: 0 } } }] },
      [{}],
    ),
  ).toThrow('marks[0].encoding.size.value is a number above 0')
})

test('a 1.x surface opacity lifts, keeping the members beside it for the check to refuse', () => {
  expect(liftSurface({ opacity: 0.5 })).toEqual({
    encoding: { opacity: { value: 0.5 } },
  })
  expect(checkedFigure({ surface: { opacity: 0.5 } }, [])).toEqual({
    surface: { encoding: { opacity: { value: 0.5 } } },
  })
  expect(() =>
    checkedFigure({ surface: { opacity: 0.5, bogus: 1 } }, []),
  ).toThrow('surface.bogus is not a member of a surface')
})

test('a surface turned off with show keeps its settings, and show is a boolean', () => {
  const surface = { show: false, encoding: { opacity: { value: 0.2 } } }
  expect(surfaceProblems(surface)).toEqual([])
  expect(drawnSurface(surface)).toBeUndefined()
  expect(drawnSurface({ ...surface, show: true })).toEqual({
    ...surface,
    show: true,
  })
  expect(liftSurface({ show: false, opacity: 0.5 })).toEqual({
    show: false,
    encoding: { opacity: { value: 0.5 } },
  })
  expect(surfaceProblems({ show: 'no' })).toEqual([
    'surface.show is true or false, not "no"',
  ])
})

test('a surface that writes an encoding is not lifted, and its opacity is refused beside it', () => {
  const surface = { opacity: 0.5, encoding: { opacity: { value: 0.2 } } }
  expect(liftSurface(surface)).toBe(surface)
  expect(surfaceProblems(surface)).toEqual([
    'surface.opacity is not a member of a surface, which takes show and an encoding',
  ])
})

test('a 1.x opacity out of range is reported under the path the user wrote', () => {
  expect(surfaceProblems({ opacity: 2 })).toEqual([
    'surface.opacity is a number from 0 to 1, not 2',
  ])
  expect(() => checkedFigure({ surface: { opacity: '0.5' } }, [])).toThrow(
    'surface.opacity is a number from 0 to 1, not "0.5"',
  )
})

test('a surface, its encoding and its opacity are objects, not lists', () => {
  expect(surfaceProblems([])).toEqual([
    'surface is an object such as { encoding: { opacity: { value: 0.5 } } }',
  ])
  expect(surfaceProblems({ encoding: [] })).toEqual([
    'surface.encoding is an object such as { opacity: { value: 0.5 } }',
  ])
  expect(surfaceProblems({ encoding: { opacity: [] } })).toEqual([
    'surface.encoding.opacity is an object such as { value: 0.5 }',
  ])
})

test('a mark or distance names a channel it does not read', () => {
  expect(
    markProblems(
      [
        { site: 'A:1', encoding: { strokeWidth: { value: 3 } } },
        { site: 'A:2', encoding: { opacity: { value: 0.5 } } },
        { site: 'A:3', encoding: 'big' },
        { site: 'A:4', encoding: { color: { field: 'plddt' } } },
      ],
      [{}],
    ),
  ).toEqual([
    'marks[0].encoding.strokeWidth is not a channel of a mark, which reads color and size',
    'marks[1].encoding.opacity is not a channel of a mark, which reads color and size',
    "marks[2].encoding is an object such as { color: { value: '#2e9e6b' } }",
    'marks[3].encoding.color.field is refused: a site mark draws one color, { value }; a mark with a filter colors by a field',
  ])
  expect(
    distanceProblems(
      [{ a: 'A:46', b: 'A:80', encoding: { size: { value: 3 } } }],
      [{}],
    ),
  ).toEqual([
    'distances[0].encoding.size is not a channel of a distance, which reads color and strokeWidth',
  ])
})

test('a mark takes any CSS color, as the view color does', () => {
  expect(
    markProblems(
      [
        { site: 'A:1', encoding: { color: { value: 'crimson' } } },
        { site: 'A:2', encoding: { color: { value: 'rgb(0, 128, 0)' } } },
      ],
      [{}],
    ),
  ).toEqual([])
})

test('a saved session opens as 2.1 drew it, less what the view does not read', () => {
  expect(
    checkedStoredFigure(
      {
        marks: [
          {
            site: 'A:1',
            encoding: {
              color: { value: '#d62728', legend: { missingLabel: 'x' } },
              opacity: { value: 0.5 },
              size: { value: 12 },
            },
          },
          {
            site: 'A:2',
            mark: 'none',
            label: 'x',
            encoding: { size: { value: 2 } },
          },
          {
            site: 'A:3',
            color: '#111111',
            encoding: { color: { value: '#222222' } },
          },
          { site: 'A:4', encoding: null },
          { site: 'A:5', encoding: { color: {} } },
          {
            site: 'A:6',
            style: 'none',
            label: 'y',
            encoding: { size: { value: 2 } },
          },
        ],
        distances: [
          {
            a: 'A:1',
            b: 'A:2',
            encoding: { size: { value: 3 }, strokeWidth: { value: 2 } },
          },
        ],
      },
      [{}],
    ),
  ).toEqual({
    marks: [
      { site: 'A:1', encoding: { color: { value: '#d62728' } } },
      { site: 'A:2', mark: 'text', encoding: { text: { value: 'x' } } },
      { site: 'A:3', encoding: { color: { value: '#222222' } } },
      { site: 'A:4' },
      { site: 'A:5' },
      { site: 'A:6', mark: 'text', encoding: { text: { value: 'y' } } },
    ],
    distances: [
      { a: 'A:1', b: 'A:2', encoding: { strokeWidth: { value: 2 } } },
    ],
  })
})

test('applyFigure refuses what a saved session drops', () => {
  expect(() =>
    checkedFigure(
      { marks: [{ site: 'A:1', encoding: { opacity: { value: 0.5 } } }] },
      [{}],
    ),
  ).toThrow('marks[0].encoding.opacity is not a channel of a mark')
})

test('a launch writes a 1.24 none mark as its text, drops one with no label, and drops a 1.24 color that does not parse beside an encoding', () => {
  expect(
    readableLayers('marks', [
      {
        site: 'A:1',
        style: 'none',
        label: 'x',
        encoding: { size: { value: 2 } },
      },
      { site: 'A:2', color: 'zzz', encoding: { opacity: { value: 0.5 } } },
      { site: 'A:3', mark: 'none' },
      { site: 'A:4', mark: 'sticks', label: 'y', color: '#123456' },
    ]),
  ).toEqual({
    readable: [
      { site: 'A:1', mark: 'text', encoding: { text: { value: 'x' } } },
      { site: 'A:2' },
      { site: 'A:4', mark: 'sticks', color: '#123456' },
      {
        site: 'A:4',
        mark: 'text',
        encoding: { text: { value: 'y' }, color: { value: '#123456' } },
      },
    ],
    dropped: [
      "marks[1].color is now encoding: { color: { value: '#2e9e6b' } }",
      'marks[1].encoding.opacity is not a channel of a mark, which reads color and size',
      'marks[2] is a none mark with no label, which draws nothing',
    ],
  })
})

const FILTER_EXAMPLE =
  "{ mark: 'sticks', filter: [{ field: 'plddt', lt: 50 }] }"

const pathogenic = [{ field: 'clinvarPathogenicCount', gte: 1 }]

test('a mark draws at a site or on the residues a filter passes, never both and never neither', () => {
  expect(
    markProblems(
      [
        { mark: 'sticks' },
        { site: 'A:12', filter: pathogenic, mark: 'sticks' },
        { mark: 'text', filter: pathogenic },
        { mark: 'sticks', filter: pathogenic },
      ],
      [{}],
      { columns: ['clinvarPathogenicCount'] },
    ),
  ).toEqual([
    `marks[0] names no site or filter: a mark draws at a site such as { site: 'A:248' }, or on the residues a filter passes, such as ${FILTER_EXAMPLE}`,
    'marks[1] names both a site and a filter: a mark draws at a site, or on the residues a filter passes, not both',
    'marks[2] is a text mark with a filter: text on each residue a filter passes needs encoding.text.field, which the view does not read yet; write a text mark at each site',
    `marks[2] is a text mark with no encoding.text: write its text as ${TEXT_EXAMPLE}`,
  ])
})

test('a mark’s filter reads the residue table a structure’s filter reads, columns included', () => {
  const marks = [
    { mark: 'spheres', filter: [{ field: 'plddt', lt: 50 }] },
    { mark: 'sticks', filter: [{ field: 'af', gte: 0.01 }] },
    { mark: 'sticks', filter: [{ field: 'structure', equal: 'x' }] },
  ]
  expect(markProblems(marks, [{}], { columns: ['af'] })).toEqual([
    'marks[2].filter[0].field is one of residue, chain, plddt, bFactor, hydrophobicity, residueName, secondaryStructure, moleculeType, mappedChain, exon or a lookup column (af), not "structure": structure is a color field: a structure\'s filter reads its own residues, and a mark names its structure with structure',
  ])
  expect(markProblems(marks.slice(0, 2), [{}], { columns: [] })).toEqual([
    'marks[1].filter[0].field is one of residue, chain, plddt, bFactor, hydrophobicity, residueName, secondaryStructure, moleculeType, mappedChain, exon, not "af"',
  ])
  // before the view lifts its color, a launch's columns are not known yet
  expect(markProblems(marks.slice(0, 2), [{}])).toEqual([])
})

test('a filter mark colors by a field through the view color’s channel, and a site mark by one color', () => {
  expect(
    markProblems(
      [
        {
          mark: 'spheres',
          filter: pathogenic,
          encoding: {
            color: {
              field: 'alphaMissense',
              scale: { type: 'linear' },
              legend: { title: 'AlphaMissense' },
            },
          },
        },
        {
          mark: 'spheres',
          filter: pathogenic,
          encoding: { color: { field: 'residue' } },
        },
        {
          mark: 'spheres',
          filter: pathogenic,
          encoding: { color: { field: 'gnomad', scale: { type: 'bent' } } },
        },
        {
          mark: 'sticks',
          filter: pathogenic,
          encoding: { color: { field: 'alignmentDomain' } },
        },
        {
          mark: 'sticks',
          filter: pathogenic,
          legend: 'pathogenic',
          encoding: { color: { field: 'plddt' } },
        },
        {
          mark: 'sticks',
          filter: pathogenic,

          encoding: {
            color: { value: '#d62728', legend: { title: 'pathogenic' } },
          },
        },
      ],
      [{}],
      { columns: ['clinvarPathogenicCount', 'alphaMissense'] },
    ),
  ).toEqual([
    'marks[2].encoding.color.scale.type is one of ordinal, linear, log, symlog, threshold',
    'marks[2].encoding.color.field is a field of the view or a lookup column (clinvarPathogenicCount, alphaMissense), not "gnomad"',
    "marks[3].encoding.color.field is refused: alignmentDomain colors the view alone, whose layers draw the alignment's domains and sites",
    'marks[4].legend is now encoding.color.legend: { title: "pathogenic" }, the key\'s title for the mark\'s color',
  ])
})

test('a cartoon on the residues a filter passes is no chain the structure covers', () => {
  expect(
    markProblems(
      [{ mark: 'cartoon', filter: [{ field: 'chain', equal: 'G' }] }],
      [{}],
    ),
  ).toEqual([])
})

test('a saved filter mark keeps its field color, and a round trip is stable', () => {
  const marks = [
    {
      mark: 'spheres',
      filter: [{ field: 'af', gte: 0.01 }],
      structure: 1,
      encoding: {
        color: { field: 'af', legend: { title: 'Allele frequency' } },
        size: { value: 0.5 },
      },
    },
  ]
  const reading = { columns: ['af'] }
  const stored = checkedStoredFigure({ marks }, [{}, {}], reading)
  expect(stored).toEqual({ marks })
  expect(checkedFigure(stored, [{}, {}], reading)).toEqual(stored)
})

const PATHOGENIC_STICKS = {
  mark: 'sticks',
  filter: [{ field: 'pathogenic', gte: 1 }],
  encoding: { color: { field: 'alphaMissense' } },
}

test('a mark colored by a source field reads the column its lookup gives, and names the lookup when the view lacks it', () => {
  // per-residue-values.md, "Mark the residues the table selects"
  const transform = [
    {
      type: 'lookup',
      from: {
        source: 'clinvar',
        filter: [
          { field: 'category', oneOf: ['pathogenic', 'likely pathogenic'] },
        ],
      },
      ops: [{ op: 'distinct', field: 'substitution', as: 'pathogenic' }],
    },
    {
      type: 'lookup',
      from: { source: 'alphaMissense' },
      ops: [{ op: 'mean', field: 'score', as: 'alphaMissense' }],
    },
  ]
  expect(settingRefusals({ transform })).toEqual([])
  expect(
    markProblems([PATHOGENIC_STICKS], [{}], {
      columns: columnNamesOf(transform),
    }),
  ).toEqual([])
  expect(
    markProblems([PATHOGENIC_STICKS], [{}], {
      columns: columnNamesOf(transform.slice(0, 1)),
    }),
  ).toEqual([
    'marks[0].encoding.color.field is a field of the view or a lookup column (pathogenic), not "alphaMissense": alphaMissense is the column of a lookup of AlphaMissense, which the view lacks; write that lookup in transform',
  ])
})
