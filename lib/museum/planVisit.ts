// Visit planning: pure function over the catalogue. Powers the copilot's no-AI mode and the MCP tool.
import { hash } from './integrity'
import { getExhibits, type Exhibit, type RoomId } from './catalogue'

export const MINUTES_PER_EXHIBIT = 2.5
export const DURATIONS = [5, 10, 20, 45] as const
export type Duration = (typeof DURATIONS)[number]

export type PlanInput = { minutes?: number; interests?: RoomId[]; seed?: number }

/**
 * Picks about one exhibit per 2.5 minutes, preferring the visitor's rooms,
 * alternating fait / futur, and returns them in chronological order (a walk through time).
 */
export function planVisit({ minutes = 10, interests = [], seed = 0 }: PlanInput, pool: Exhibit[] = getExhibits()): Exhibit[] {
  const count = Math.max(1, Math.floor(minutes / MINUTES_PER_EXHIBIT))
  const shuffle = (list: Exhibit[]) =>
    [...list].sort((a, b) => hash(`${seed}:${a.slug}`) - hash(`${seed}:${b.slug}`) || a.slug.localeCompare(b.slug))

  const preferred = interests.length ? pool.filter((e) => interests.includes(e.room)) : pool
  const others = interests.length ? pool.filter((e) => !interests.includes(e.room)) : []

  const pick: Exhibit[] = []
  for (const group of [preferred, others]) {
    const queues = {
      fait: shuffle(group.filter((e) => e.kind === 'fait')),
      futur: shuffle(group.filter((e) => e.kind === 'futur')),
    }
    // Alternate, starting with whichever kind is currently under-represented.
    while (pick.length < count && (queues.fait.length || queues.futur.length)) {
      const faits = pick.filter((e) => e.kind === 'fait').length
      const want = faits <= pick.length - faits ? 'fait' : 'futur'
      const next = queues[want].shift() ?? queues[want === 'fait' ? 'futur' : 'fait'].shift()
      if (next) pick.push(next)
    }
  }
  return pick.sort((a, b) => a.year - b.year || a.title.localeCompare(b.title, 'fr'))
}
