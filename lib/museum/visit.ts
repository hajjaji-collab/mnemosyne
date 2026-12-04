// The 3D visit ("Visite 3D"): plain data for the walk through the hall and the six rooms.
// Pure helpers plus one getter over the catalogue. The 3D code never reads files (rule 4):
// pages call getVisitRooms() on the server and pass the result down as props.

import { getExhibits, getRooms, hasImage, type Exhibit, type ExhibitKind, type RoomId } from './catalogue'

export type YearSpan = { from: number; to: number }

/** Earliest and latest year among some exhibits, or null when there are none. */
export function yearSpan(exhibits: Pick<Exhibit, 'year'>[]): YearSpan | null {
  if (exhibits.length === 0) return null
  const years = exhibits.map((e) => e.year)
  return { from: Math.min(...years), to: Math.max(...years) }
}

/** Short visual label: "2012 – 2044", or "2030" for a single year. Empty when there is no span. */
export function spanLabel(span: YearSpan | null): string {
  if (!span) return ''
  return span.from === span.to ? `${span.from}` : `${span.from} – ${span.to}`
}

/** Sentence fragment for text and screen readers: "de 2012 à 2044", or "en 2030". */
export function spanPhrase(span: YearSpan | null): string {
  if (!span) return ''
  return span.from === span.to ? `en ${span.from}` : `de ${span.from} à ${span.to}`
}

/** Chronological order, then alphabetical (French collation) for works of the same year. */
export function byYear(a: Pick<Exhibit, 'year' | 'title'>, b: Pick<Exhibit, 'year' | 'title'>): number {
  return a.year - b.year || a.title.localeCompare(b.title, 'fr')
}

/** One work as the visit shows it: on a wall, in the room's list, and in the detail card. */
export type VisitWork = {
  slug: string
  title: string
  year: number
  kind: ExhibitKind
  falc: string
  href: string
  /** Image path, or null while the image is being restored. */
  image: string | null
}

export type VisitRoom = {
  id: RoomId
  name: string
  numeral: string
  vibe: string
  tagline: string
  colour: string
  span: YearSpan | null
  /** Precomputed texts, so the client never needs these helpers: "2012 – 2044", "de 2012 à 2044". */
  spanLabel: string
  spanPhrase: string
  /** "3 faits réels et 3 souvenirs du futur" */
  summary: string
  /** The room's epigraph: shown in the side panel and engraved on the 3D room's walls. */
  quote: { text: string; author: string; source: string; meaning: string }
  /** Sorted by year: the frames hang in that order, so walking the room walks through time. */
  works: VisitWork[]
}

export function toVisitWork(e: Exhibit): VisitWork {
  return {
    slug: e.slug,
    title: e.title,
    year: e.year,
    kind: e.kind,
    falc: e.falc,
    href: `/oeuvres/${e.slug}`,
    image: hasImage(e) ? e.image : null,
  }
}

/** The six rooms in visiting order, each with its year span and its works in chronological order. */
export function getVisitRooms(): VisitRoom[] {
  return getRooms().map((room) => {
    const exhibits = [...getExhibits({ room: room.id })].sort(byYear)
    const span = yearSpan(exhibits)
    return {
      id: room.id,
      name: room.name,
      numeral: room.numeral,
      vibe: room.vibe,
      tagline: room.tagline,
      colour: room.colour,
      span,
      spanLabel: spanLabel(span),
      spanPhrase: spanPhrase(span),
      summary: kindSummary(exhibits),
      quote: room.quote,
      works: exhibits.map(toVisitWork),
    }
  })
}

/** "3 faits réels et 3 souvenirs du futur" (with French plurals; a zero count is left out). */
export function kindSummary(works: Pick<Exhibit, 'kind'>[]): string {
  const facts = works.filter((w) => w.kind === 'fait').length
  const future = works.length - facts
  const parts: string[] = []
  if (facts) parts.push(`${facts} ${facts > 1 ? 'faits réels' : 'fait réel'}`)
  if (future) parts.push(`${future} ${future > 1 ? 'souvenirs du futur' : 'souvenir du futur'}`)
  return parts.join(' et ')
}
