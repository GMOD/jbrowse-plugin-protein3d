import { types } from '@jbrowse/mobx-state-tree'
import { autorun } from 'mobx'
import { beforeEach, expect, test, vi } from 'vitest'

import { applyColorTheme } from './applyColorTheme'
import { drawOnlyTableResidues } from './structurePipeline'
import { syncSurfaces } from './surface'
import { makeViewPainter } from './viewPainter'

import type { PaintedColor } from './applyColorTheme'
import type { ColorSetting } from './color/setting'
import type { ViewPainterHost } from './viewPainter'
import type { Structure } from 'molstar/lib/mol-model/structure'

vi.mock('./applyColorTheme', () => ({ applyColorTheme: vi.fn() }))
vi.mock('./structurePipeline', () => ({ drawOnlyTableResidues: vi.fn() }))
vi.mock('./surface', () => ({ syncSurfaces: vi.fn() }))
vi.mock('./drawnResidueIds', () => ({ drawnResidueIds: () => new Map() }))
vi.mock('./loadMolstar', () => ({ default: async () => ({}) }))

const paint = vi.mocked(applyColorTheme)
const surfaces = vi.mocked(syncSurfaces)
const narrow = vi.mocked(drawOnlyTableResidues)

const model = { id: 'model' } as unknown as Structure

const TestStructure = types
  .model({})
  .volatile(() => ({
    molstarStructures: [model],
    mappedEntity: { entityId: '1' },
    structureId: 'structure-1',
    placedValues: undefined,
    structureConfidence: undefined,
    filter: [{ field: 'plddt', gte: 70 }],
    residueTable: { entityId: '1', confidence: true, placed: {} },
    keys: undefined as unknown,
  }))
  .actions(self => ({
    setFilterResidueKeys(keys: unknown) {
      self.keys = keys
    },
    setDrawnResidueIds() {},
  }))

const Host = types
  .model({ structures: types.array(TestStructure) })
  .volatile(() => ({
    molstarPluginContext: {},
    colorSetting: { encoding: {}, transform: [] } as ColorSetting,
    colorPresets: {},
    exonNumbers: [],
    surface: undefined,
    paintsPending: 0,
    painted: undefined as PaintedColor | undefined,
    notices: new Array<unknown>(),
  }))
  .actions(self => ({
    colorBy(field: string) {
      self.colorSetting = { encoding: { color: { field } }, transform: [] }
    },
    countPaint(delta: number) {
      self.paintsPending += delta
    },
    addNotice(notice: unknown) {
      self.notices.push(notice)
    },
    setPaintedColor(color: PaintedColor | undefined) {
      self.painted = color
    },
  }))

function setup() {
  const host = Host.create({ structures: [{}] })
  autorun(makeViewPainter(host as unknown as ViewPainterHost))
  return host
}

const fieldsPainted = () =>
  paint.mock.calls.map(([{ setting }]) => setting.encoding.color?.field)

beforeEach(() => {
  vi.clearAllMocks()
  narrow.mockResolvedValue(new Map([[model, new Set([3])]]))
  surfaces.mockResolvedValue(false)
  paint.mockImplementation(async ({ setting }) => ({
    kind: 'value',
    color: setting.encoding.color?.field ?? 'none',
    unvalued: new Set(),
  }))
})

test('of three colors chosen while the first is drawn, the last is painted and the one between draws nothing', async () => {
  let release = () => {}
  surfaces.mockImplementationOnce(
    () =>
      new Promise(resolve => {
        release = () => {
          resolve(false)
        }
      }),
  )
  const host = setup()
  await vi.waitFor(() => {
    expect(surfaces).toHaveBeenCalledTimes(1)
  })
  host.colorBy('chain')
  host.colorBy('residue')
  expect(host.paintsPending).toBe(3)
  release()
  await vi.waitFor(() => {
    expect(host.paintsPending).toBe(0)
  })
  expect(surfaces).toHaveBeenCalledTimes(2)
  expect(fieldsPainted()).toEqual(['residue'])
  expect(host.painted).toMatchObject({ color: 'residue' })
  expect(host.structures[0]!.keys).toEqual(new Map([[model, new Set([3])]]))
})

test('a paint that fails is a notice, and the next one still paints', async () => {
  const failure = vi.spyOn(console, 'error').mockImplementation(() => {})
  surfaces.mockRejectedValueOnce(new Error('no surface'))
  const host = setup()
  await vi.waitFor(() => {
    expect(host.paintsPending).toBe(0)
  })
  expect(host.notices.map(String)).toEqual(['Error: no surface'])
  failure.mockRestore()
  host.colorBy('chain')
  await vi.waitFor(() => {
    expect(host.painted).toMatchObject({ color: 'chain' })
  })
})
