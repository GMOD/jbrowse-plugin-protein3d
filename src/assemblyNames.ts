import { getConfAssemblyNamesOrNone } from '@jbrowse/core/util/tracks'

import type { AnyConfiguration } from '@jbrowse/core/configuration'

interface NamedAssembly {
  name: string
  aliases: readonly string[]
}

/** Every name an assembly goes by: the one asked for, which stands alone until
 * the assembly loads, then its own and its aliases. */
export function assemblySpellings(
  assemblyName: string | undefined,
  assembly: NamedAssembly | undefined,
) {
  return [
    ...new Set([
      ...(assemblyName ? [assemblyName] : []),
      ...(assembly ? [assembly.name, ...assembly.aliases] : []),
    ]),
  ]
}

/** Whether a track is on the assembly `spellings` names. A track naming no
 * assembly is on every one, as the host's track selector has it. */
export function isTrackOnAssembly(
  conf: AnyConfiguration,
  spellings: readonly string[],
) {
  const names = getConfAssemblyNamesOrNone(conf)
  return names.length === 0 || names.some(name => spellings.includes(name))
}
