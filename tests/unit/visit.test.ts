import { describe, expect, it } from 'vitest'
import { getExhibits, getRooms } from '@/lib/museum/catalogue'
import { byYear, getVisitRooms, kindSummary, spanLabel, spanPhrase, yearSpan } from '@/lib/museum/visit'

describe('year spans', () => {
  it('finds the earliest and latest year', () => {
    expect(yearSpan([{ year: 2030 }, { year: 2012 }, { year: 2044 }])).toEqual({ from: 2012, to: 2044 })
    expect(yearSpan([])).toBeNull()
  })
  it('labels a span for the eye and for the ear', () => {
    expect(spanLabel({ from: 2012, to: 2044 })).toBe('2012 – 2044')
    expect(spanLabel({ from: 2030, to: 2030 })).toBe('2030')
    expect(spanLabel(null)).toBe('')
    expect(spanPhrase({ from: 2012, to: 2044 })).toBe('de 2012 à 2044')
    expect(spanPhrase({ from: 2030, to: 2030 })).toBe('en 2030')
  })
})

describe('chronological order', () => {
  it('sorts by year, then by title', () => {
    const list = [
      { year: 2030, title: 'B' },
      { year: 2012, title: 'Z' },
      { year: 2030, title: 'A' },
    ].sort(byYear)
    expect(list.map((w) => `${w.year}${w.title}`)).toEqual(['2012Z', '2030A', '2030B'])
  })
})

describe('kindSummary', () => {
  it('counts facts and memories of the future with plurals', () => {
    expect(kindSummary([{ kind: 'fait' }, { kind: 'fait' }, { kind: 'futur' }])).toBe('2 faits réels et 1 souvenir du futur')
    expect(kindSummary([{ kind: 'futur' }])).toBe('1 souvenir du futur')
    expect(kindSummary([])).toBe('')
  })
})

describe('getVisitRooms', () => {
  const rooms = getVisitRooms()

  it('keeps every room, in order, and every exhibit exactly once', () => {
    expect(rooms.map((r) => r.id)).toEqual(getRooms().map((r) => r.id))
    const slugs = rooms.flatMap((r) => r.works.map((w) => w.slug))
    expect(new Set(slugs).size).toBe(slugs.length)
    expect(slugs.length).toBe(getExhibits().length)
  })

  it('hangs works in chronological order and gives each room its span', () => {
    for (const room of rooms) {
      const years = room.works.map((w) => w.year)
      expect(years).toEqual([...years].sort((a, b) => a - b))
      expect(room.span).toEqual({ from: years[0], to: years[years.length - 1] })
      for (const w of room.works) expect(w.href).toBe(`/oeuvres/${w.slug}`)
    }
  })
})
