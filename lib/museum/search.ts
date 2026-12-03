// Full-text search over the collection (Fuse). Server side: built from the catalogue.
import Fuse from 'fuse.js'
import { getExhibits, getRooms, type Exhibit, type ExhibitFilter } from './catalogue'

let index: Fuse<Exhibit> | undefined
function fuse(): Fuse<Exhibit> {
  if (!index) {
    const names = Object.fromEntries(getRooms().map((r) => [r.id, r.name]))
    index = new Fuse(
      getExhibits(),
      {
        keys: [
          { name: 'title', weight: 3 },
          { name: 'who', weight: 2 },
          { name: 'roomName', weight: 2, getFn: (e: Exhibit) => names[e.room] ?? e.room },
          { name: 'falc', weight: 1.5 },
          { name: 'body', weight: 0.5 },
        ],
        includeScore: true,
        ignoreLocation: true,
        ignoreDiacritics: true,
        threshold: 0.3,
        minMatchCharLength: 3,
      },
    )
  }
  return index
}

const STOP = new Set(
  'avec dans pour quoi quel quelle quels quelles qui que est sont une des les aux sur par pas plus moins tres très comment pourquoi minutes minute heure jai adore aime voir vois cest elle elles ils nous vous mais donc alors cette ces mon mes ton tes son ses leur leurs fait faire tout tous toute toutes the and what who'.split(
    ' ',
  ),
)

/** Meaningful words of a free-text question. */
export function keywords(query: string): string[] {
  return [
    ...new Set(
      query
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9\s-]/g, ' ')
        .split(/\s+/)
        .filter((w) => w.length >= 4 && !STOP.has(w)),
    ),
  ]
}

/**
 * Exhibits that best match a free-text query, best first.
 * Each keyword is searched on its own and scores add up, so whole sentences work.
 */
export function searchExhibits(query: string, filter: ExhibitFilter = {}, limit = 10): Exhibit[] {
  const words = keywords(query)
  if (words.length === 0) return []
  const scores = new Map<string, { exhibit: Exhibit; score: number }>()
  for (const word of words) {
    for (const hit of fuse().search(word)) {
      const e = hit.item
      if ((filter.room && e.room !== filter.room) || (filter.kind && e.kind !== filter.kind)) continue
      const prev = scores.get(e.slug)
      const gain = 1 - (hit.score ?? 1)
      scores.set(e.slug, { exhibit: e, score: (prev?.score ?? 0) + gain })
    }
  }
  return [...scores.values()]
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ exhibit }) => exhibit)
}
