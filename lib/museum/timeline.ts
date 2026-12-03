// Timeline layout: pure functions shared by /frise and its room-filtered views.
import type { Exhibit } from './catalogue'

export const TODAY_YEAR = 2026
export const RANGE = { from: 2006, to: 2046 } as const

export type TimelineEntry =
  | { type: 'year'; year: number; exhibits: Exhibit[]; column: number; anomaly?: string }
  | { type: 'today'; year: typeof TODAY_YEAR; column: number }

export type TimelineLayout = { entries: TimelineEntry[]; columns: number; from: number; to: number }

/**
 * Orders year groups and inserts the "Aujourd'hui" marker right after 2026.
 * `column` is a 1-based grid column on a true-scale axis: one column per calendar
 * year from `from` to `to`, plus one extra column for the marker.
 * The axis stretches to include out-of-range years (anomalies).
 */
export function layoutTimeline(groups: { year: number; exhibits: Exhibit[]; anomaly?: string }[]): TimelineLayout {
  const years = groups.map((g) => g.year)
  const from = Math.min(RANGE.from, ...years)
  const to = Math.max(RANGE.to, ...years)
  const column = (year: number) => year - from + 1 + (year > TODAY_YEAR ? 1 : 0)

  // An "echo" group (anomaly) shares its year's column and comes right after the real one.
  const sorted = [...groups].sort((a, b) => a.year - b.year || Number(!!a.anomaly) - Number(!!b.anomaly))
  const entries: TimelineEntry[] = []
  let todayPlaced = false
  for (const g of sorted) {
    if (!todayPlaced && g.year > TODAY_YEAR) {
      entries.push({ type: 'today', year: TODAY_YEAR, column: column(TODAY_YEAR) + 1 })
      todayPlaced = true
    }
    entries.push({
      type: 'year',
      year: g.year,
      exhibits: g.exhibits,
      column: column(g.year),
      ...(g.anomaly ? { anomaly: g.anomaly } : {}),
    })
  }
  if (!todayPlaced) entries.push({ type: 'today', year: TODAY_YEAR, column: column(TODAY_YEAR) + 1 })

  return { entries, columns: to - from + 2, from, to }
}
