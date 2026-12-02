import { encodedColor } from './markEncoding'
import { DEFAULT_MARK_COLOR, isFilterMark } from './residueMarks'

import type { ColorKeyEntry } from './components/ColorKey'
import type { ResidueMark } from './residueMarks'

function constantTitle(mark: ResidueMark) {
  return isFilterMark(mark) && mark.encoding?.color?.field !== undefined
    ? undefined
    : mark.encoding?.color?.legend?.title
}

/**
 * One key entry for each distinct `encoding.color.legend.title` among the
 * marks drawn in one color, in the order the marks list them, with the color
 * of the first mark that has the title. A mark colored by a field has a key of
 * its own.
 */
export function markLegend(marks: readonly ResidueMark[] | undefined) {
  const entries = new Map<string, ColorKeyEntry>()
  for (const mark of marks ?? []) {
    const title = constantTitle(mark)
    if (title !== undefined && !entries.has(title)) {
      entries.set(title, {
        label: title,
        color: encodedColor(mark.encoding, DEFAULT_MARK_COLOR),
      })
    }
  }
  return [...entries.values()]
}
