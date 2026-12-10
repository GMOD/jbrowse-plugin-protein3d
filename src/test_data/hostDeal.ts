import { categoricalColorScale } from '../vendor/jbrowse-color/categoricalScale'

/** The colors a host track's color channel paints `values` shown together. */
export function hostDeal(values: readonly string[]) {
  const scale = categoricalColorScale([], [], new Map())
  const batch = new Set(values)
  return new Map(values.map(value => [value, scale.among(value, batch)]))
}
