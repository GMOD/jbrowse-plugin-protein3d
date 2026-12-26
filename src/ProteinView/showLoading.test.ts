import { types } from '@jbrowse/mobx-state-tree'
import { expect, test, vi } from 'vitest'

import { drawInView, showLoading } from './showLoading'
import { superpositionKeys } from './structureSuperposer'

import type { SuperpositionKey } from './structureSuperposer'
import type { PluginContext } from 'molstar/lib/mol-plugin/context'

function structure(state: {
  loading: boolean
  variantEffectsPending?: boolean
  loadedToMolstar?: boolean
}) {
  return {
    variantEffectsPending: false,
    loadedToMolstar: !state.loading,
    molstarStructures: [],
    mappedEntity: undefined,
    alignment: undefined,
    ...state,
  }
}

const pending = structure({ loading: true })
const settled = structure({ loading: false })
const valuesOnTheirWay = structure({
  loading: false,
  variantEffectsPending: true,
})
const failed = structure({ loading: false, loadedToMolstar: false })
const noKeys: readonly SuperpositionKey[] = []
const base = {
  minimized: false,
  error: undefined,
  paintsPending: 0,
  molstarBusy: false,
  superposedKeys: noKeys,
  superposing: false,
}

function superposed(structures: ReturnType<typeof structure>[]) {
  return { ...base, structures, superposedKeys: superpositionKeys(structures) }
}

test('an empty view is not loading', () => {
  expect(showLoading({ ...base, structures: [] })).toBe(false)
})

test('a view is loading while any structure is', () => {
  expect(showLoading({ ...base, structures: [settled, pending] })).toBe(true)
  expect(showLoading(superposed([settled, settled]))).toBe(false)
})

test("a view is loading while a color field's values are on their way", () => {
  expect(showLoading(superposed([settled, valuesOnTheirWay]))).toBe(true)
})

test('a view is loading while a paint is queued', () => {
  expect(
    showLoading({ ...base, paintsPending: 1, structures: [settled] }),
  ).toBe(true)
  expect(
    showLoading({ ...base, paintsPending: 0, structures: [settled] }),
  ).toBe(false)
})

test('a view is loading while Mol* is still working', () => {
  expect(
    showLoading({ ...base, molstarBusy: true, structures: [settled] }),
  ).toBe(true)
  expect(
    showLoading({
      ...base,
      minimized: true,
      molstarBusy: true,
      structures: [settled],
    }),
  ).toBe(false)
})

test('a view is loading until its loaded structures are superposed', () => {
  const second = structure({ loading: false })
  expect(showLoading({ ...base, structures: [settled, second] })).toBe(true)
  expect(showLoading(superposed([settled, second]))).toBe(false)
})

test('a structure that failed to load holds no superposition back', () => {
  expect(showLoading({ ...base, structures: [settled, failed] })).toBe(false)
})

test('a minimized or errored view is not waiting on anything', () => {
  expect(showLoading({ ...base, minimized: true, structures: [pending] })).toBe(
    false,
  )
  expect(
    showLoading({ ...base, error: new Error('x'), structures: [pending] }),
  ).toBe(false)
  expect(
    showLoading({ ...base, minimized: true, paintsPending: 1, structures: [] }),
  ).toBe(false)
  expect(
    showLoading({ ...base, minimized: true, structures: [settled, settled] }),
  ).toBe(false)
})

const Drawing = types
  .model({})
  .volatile(() => ({
    paintsPending: 0,
    molstarPluginContext: undefined as PluginContext | undefined,
    notices: new Array<unknown>(),
  }))
  .actions(self => ({
    setPlugin(plugin: PluginContext) {
      self.molstarPluginContext = plugin
    },
    countPaint(delta: number) {
      self.paintsPending += delta
    },
    addNotice(notice: unknown) {
      self.notices.push(notice)
    },
  }))

test('a drawing holds the ready marker until it settles, and one that fails is a notice', async () => {
  const host = Drawing.create()
  const plugin = {} as PluginContext
  host.setPlugin(plugin)
  let finish = () => {}
  const running = drawInView(
    host,
    plugin,
    () =>
      new Promise<void>(resolve => {
        finish = resolve
      }),
  )
  expect(host.paintsPending).toBe(1)
  await Promise.resolve()
  finish()
  await running
  expect(host.paintsPending).toBe(0)
  const failure = vi.spyOn(console, 'error').mockImplementation(() => {})
  await drawInView(host, plugin, () => Promise.reject(new Error('no plugin')))
  failure.mockRestore()
  expect(host.paintsPending).toBe(0)
  expect(host.notices.map(String)).toEqual(['Error: no plugin'])
})
