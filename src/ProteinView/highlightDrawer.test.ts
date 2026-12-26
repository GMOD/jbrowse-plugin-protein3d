// @vitest-environment jsdom
import { types } from '@jbrowse/mobx-state-tree'
import { autorun } from 'mobx'
import { expect, test, vi } from 'vitest'

import { loadCaOnly } from '../test_data/molstarPlugin'
import { makeHighlightDrawer, makeResetTurner } from './highlightDrawer'
import loadMolstar from './loadMolstar'
import { withTemporaryMolstarPlugin } from './withTemporaryMolstarPlugin'

import type { HighlightDrawerHost } from './highlightDrawer'
import type { SavedCamera } from './savedCamera'
import type { ResidueMark } from './sessionHighlights'
import type { PluginContext } from 'molstar/lib/mol-plugin/context'

const LABELLED: ResidueMark = {
  entityId: '1',
  labelSeqIds: [5],
  label: 'G12',
  color: '#d1007a',
}
const CAMERA: SavedCamera = {
  position: [0, 0, 50],
  target: [0, 0, 0],
  up: [0, 1, 0],
}

const Host = types
  .model({})
  .volatile(() => ({
    molstarPluginContext: undefined as PluginContext | undefined,
    camera: undefined as SavedCamera | undefined,
    structures: [] as HighlightDrawerHost['structures'],
    paintsPending: 0,
  }))
  .actions(self => ({
    set(changes: Partial<Pick<typeof self, 'camera' | 'structures'>>) {
      Object.assign(self, changes)
    },
    setPlugin(plugin: PluginContext) {
      self.molstarPluginContext = plugin
    },
    countPaint(delta: number) {
      self.paintsPending += delta
    },
    addNotice(notice: unknown) {
      throw new Error(`unexpected notice: ${String(notice)}`)
    },
  }))

/** A headless plugin with a helix loaded and a canvas that records resets */
async function setup(
  run: (scene: {
    host: ReturnType<typeof Host.create>
    plugin: PluginContext
    structure: HighlightDrawerHost['structures'][number]
    resets: { snapshot?: unknown }[]
  }) => Promise<void>,
) {
  await withTemporaryMolstarPlugin(async plugin => {
    const { structures } = await loadCaOnly(plugin, [
      { asym: 'A', entity: '1', residues: Array<string>(12).fill('ALA') },
    ])
    const resets: { snapshot?: unknown }[] = []
    Object.assign(plugin, {
      canvas3d: {
        props: {
          cameraFog: { name: 'off' },
          cameraClipping: { far: true },
        },
        setProps: () => {},
        add: () => {},
        update: () => {},
        remove: () => {},
        mark: () => {},
        syncVisibility: () => {},
        requestDraw: () => {},
        requestCameraReset: (options: { snapshot?: unknown }) => {
          resets.push(options)
        },
      },
    })
    const host = Host.create()
    host.setPlugin(plugin)
    try {
      await run({
        host,
        plugin,
        resets,
        structure: {
          molstarStructures: structures,
          sessionHighlightMarks: [LABELLED],
          filter: undefined,
          filterResidueKeys: new Map(),
          seededSelection: false,
        },
      })
    } finally {
      Object.assign(plugin, { canvas3d: undefined })
    }
  })
}

const settled = (host: { paintsPending: number }) =>
  vi.waitFor(() => {
    expect(host.paintsPending).toBe(0)
  })

test('the first labelled highlight turns the camera once, and not beside a seeded selection or a fixed camera', async () => {
  await setup(async ({ host, structure, resets }) => {
    const dispose = autorun(makeHighlightDrawer(host))
    host.set({ structures: [{ ...structure, seededSelection: true }] })
    await settled(host)
    host.set({ camera: CAMERA, structures: [structure] })
    await settled(host)
    expect(resets).toHaveLength(0)
    host.set({ camera: undefined, structures: [{ ...structure }] })
    await settled(host)
    expect(resets).toHaveLength(1)
    host.set({ structures: [{ ...structure }] })
    await settled(host)
    expect(resets).toHaveLength(1)
    dispose()
  })
})

test('Reset Zoom faces the labelled residues, returns to a fixed camera, and is let go when the view closes', async () => {
  await setup(async ({ host, plugin, structure, resets }) => {
    const { PluginCommands } = await loadMolstar()
    const { turnResets, dispose } = makeResetTurner(host)
    const stop = autorun(turnResets)
    const draw = autorun(makeHighlightDrawer(host))
    host.set({ structures: [structure] })
    await settled(host)
    resets.length = 0
    await PluginCommands.Camera.Reset(plugin, {})
    expect(resets.some(r => typeof r.snapshot === 'function')).toBe(true)
    host.set({ camera: CAMERA })
    resets.length = 0
    await PluginCommands.Camera.Reset(plugin, {})
    expect(resets.at(-1)?.snapshot).toMatchObject({ mode: 'perspective' })
    dispose()
    resets.length = 0
    await PluginCommands.Camera.Reset(plugin, {})
    expect(resets.filter(r => r.snapshot)).toEqual([])
    stop()
    draw()
  })
})
