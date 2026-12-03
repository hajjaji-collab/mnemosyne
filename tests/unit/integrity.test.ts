import { describe, expect, it } from 'vitest'
import { FLOOR, integrityAt, parseIntegrity, restore, seedIntegrity, sight } from '@/lib/museum/integrity'

const HOUR = 3_600_000

describe('integrity', () => {
  it('seeds a stable first value between 40 and 90', () => {
    for (const slug of ['crispr-cas9', 'ingenuity-mars', 'a', 'zzz-long-slug-name']) {
      const v = seedIntegrity(slug)
      expect(v).toBeGreaterThanOrEqual(40)
      expect(v).toBeLessThanOrEqual(90)
      expect(seedIntegrity(slug)).toBe(v)
    }
  })

  it('loses 8 points per hour and never drops below 15', () => {
    const record = { v: 100, t: 0 }
    expect(integrityAt(record, 0)).toBe(100)
    expect(integrityAt(record, HOUR)).toBe(92)
    expect(integrityAt(record, 5 * HOUR)).toBe(60)
    expect(integrityAt(record, 100 * HOUR)).toBe(FLOOR)
  })

  it('records the first sighting once, then decays from it', () => {
    const first = sight({}, 'crispr-cas9', 0)
    expect(first.value).toBe(seedIntegrity('crispr-cas9'))
    const later = sight(first.state, 'crispr-cas9', 2 * HOUR)
    expect(later.state).toBe(first.state)
    expect(later.value).toBe(Math.max(FLOOR, first.value - 16))
  })

  it('restores to 100', () => {
    const state = restore({ x: { v: 20, t: 0 } }, 'x', 10 * HOUR)
    expect(integrityAt(state.x, 10 * HOUR)).toBe(100)
  })

  it('drops malformed stored records', () => {
    expect(parseIntegrity({ ok: { v: 50, t: 1 }, bad: { v: 'x', t: 1 }, out: { v: 300, t: 1 }, nope: 3 })).toEqual({
      ok: { v: 50, t: 1 },
    })
    expect(parseIntegrity('garbage')).toEqual({})
  })
})
