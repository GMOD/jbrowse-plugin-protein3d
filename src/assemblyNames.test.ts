import { expect, test } from 'vitest'

import { assemblySpellings, isTrackOnAssembly } from './assemblyNames'

import type { AnyConfiguration } from '@jbrowse/core/configuration'

const hg38 = { name: 'hg38', aliases: ['GRCh38'] }
const track = (conf: object) => conf as AnyConfiguration

test('an assembly not loaded yet goes by the name asked for', () => {
  expect(assemblySpellings('hg38', undefined)).toEqual(['hg38'])
  expect(assemblySpellings(undefined, undefined)).toEqual([])
})

test('a loaded assembly goes by its name and aliases, each once', () => {
  expect(assemblySpellings('GRCh38', hg38)).toEqual(['GRCh38', 'hg38'])
})

test('a track is on an assembly it names by any spelling, or when it names none', () => {
  const spellings = assemblySpellings('hg38', hg38)
  const on = (conf: object) => isTrackOnAssembly(track(conf), spellings)
  expect(on({ type: 'VariantTrack', assemblyNames: ['GRCh38'] })).toBe(true)
  expect(on({ type: 'VariantTrack', assemblyNames: ['mm39'] })).toBe(false)
  expect(on({ type: 'VariantTrack' })).toBe(true)
})
