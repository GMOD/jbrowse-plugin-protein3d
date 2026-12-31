import { expect, test, vi } from 'vitest'

import { localRpcManager } from '../test_data/localRpcManager'

import type * as P2sMapper from 'p2s_mapper'

const aligned = vi.hoisted(() => vi.fn())

vi.mock('p2s_mapper', async importActual => {
  const actual = await importActual<typeof P2sMapper>()
  return {
    ...actual,
    alignTranscriptToEntity: (
      ...args: Parameters<typeof actual.alignTranscriptToEntity>
    ) => {
      aligned(args[1])
      return actual.alignTranscriptToEntity(...args)
    },
  }
})

// the worker is handed every queued call before the message that aborts one
test('a call aborted while queued never starts its alignment', async () => {
  const { call } = localRpcManager()
  const align = (entitySeq: string, signal: AbortSignal) =>
    call('s', 'ProteinAlignTranscriptToEntity', {
      transcript: 'MKAA',
      entitySeq,
      algorithm: 'needleman_wunsch',
      signal,
    })
  const superseded = new AbortController()
  const answers = Promise.allSettled([
    align('MKAG', superseded.signal),
    align('MKGG', new AbortController().signal),
  ])
  superseded.abort()
  const [first, second] = await answers
  expect(first).toMatchObject({
    status: 'rejected',
    reason: { name: 'AbortError' },
  })
  expect(second.status).toBe('fulfilled')
  expect(aligned.mock.calls).toEqual([['MKGG']])
})
