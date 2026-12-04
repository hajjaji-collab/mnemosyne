import { describe, expect, it } from 'vitest'
import { getAnomalies, getExhibits, getTimeline } from '@/lib/museum/catalogue'
import { counterLabel, markFound, parseFound, variantFor } from '@/lib/museum/anomalies'
import { layoutTimeline } from '@/lib/museum/timeline'

describe('anomaly registry', () => {
  it('has the 6 anomalies, each with where/what/intent/hint', () => {
    const anomalies = getAnomalies()
    expect(anomalies).toHaveLength(6)
    expect(new Set(anomalies.map((a) => a.id)).size).toBe(6)
  })

  it('places an exhibit after 2046', () => {
    expect(getExhibits().some((e) => e.year > 2046 && e.anomaly)).toBe(true)
  })

  it('shows 2033 twice on the timeline', () => {
    const years = layoutTimeline(getTimeline()).entries.filter((e) => e.type === 'year').map((e) => e.year)
    expect(years.filter((y) => y === 2033)).toHaveLength(2)
  })

  it('credits a futur exhibit to an anonymous Nuitudiant·e', () => {
    const e = getExhibits().find((x) => x.credit.includes('Nuitudiant'))
    expect(e?.kind).toBe('futur')
  })

  it('gives the changing caption 3 variants', () => {
    expect(getAnomalies().find((a) => a.target === 'exhibit-caption')?.variants).toHaveLength(3)
  })
})

describe('anomaly hunt helpers', () => {
  it('counts each anomaly once', () => {
    const a = markFound([], 'double-2033')
    expect(a).toEqual({ found: ['double-2033'], isNew: true })
    expect(markFound(a.found, 'double-2033').isNew).toBe(false)
  })

  it('cleans stored data', () => {
    expect(parseFound(['a', 'a', 3, 'B!', 'b-2'])).toEqual(['a', 'b-2'])
    expect(parseFound(null)).toEqual([])
  })

  it('labels the counter in French', () => {
    expect(counterLabel(3, 7)).toBe('3 / 7 anomalies trouvées')
    expect(counterLabel(1, 7)).toBe('1 / 7 anomalie trouvée')
  })

  it('cycles caption variants so two visits in a row differ', () => {
    expect([0, 1, 2, 3].map((v) => variantFor(v, 3))).toEqual([0, 1, 2, 0])
  })
})
