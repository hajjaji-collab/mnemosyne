import { describe, expect, it } from 'vitest'
import { getEphemeral } from '@/lib/museum/catalogue'
import { currentExhibition, minutesUntilClose, nextExhibition } from '@/lib/museum/ephemeral'
import { assertFullDay, formatDuration, parisMinutes, type Exhibition } from '@/lib/museum/schedule'

// Paris is UTC+1 in winter (CET) and UTC+2 in summer (CEST).
const winter = (hhmm: string) => new Date(`2026-12-04T${hhmm}:00+01:00`)
const summer = (hhmm: string) => new Date(`2026-07-14T${hhmm}:00+02:00`)

describe('ephemeral schedule content', () => {
  it('has 12 exhibitions covering the whole day', () => {
    expect(getEphemeral()).toHaveLength(12)
    expect(() => assertFullDay(getEphemeral())).not.toThrow()
  })
})

describe('parisMinutes', () => {
  it('reads Paris wall-clock time in winter and summer', () => {
    expect(parisMinutes(new Date('2026-12-04T07:01:00Z'))).toBe(8 * 60 + 1)
    expect(parisMinutes(new Date('2026-07-14T07:01:00Z'))).toBe(9 * 60 + 1)
  })

  it('handles the spring-forward night (29 March 2026)', () => {
    expect(parisMinutes(new Date('2026-03-29T00:59:00Z'))).toBe(1 * 60 + 59) // 01:59 CET
    expect(parisMinutes(new Date('2026-03-29T01:00:00Z'))).toBe(3 * 60) // jumps to 03:00 CEST
  })

  it('handles the fall-back night (25 October 2026)', () => {
    expect(parisMinutes(new Date('2026-10-25T00:30:00Z'))).toBe(2 * 60 + 30) // 02:30 CEST
    expect(parisMinutes(new Date('2026-10-25T01:30:00Z'))).toBe(2 * 60 + 30) // 02:30 CET, again
  })

  it('returns 0 at midnight, not 24:00', () => {
    expect(parisMinutes(winter('00:00'))).toBe(0)
  })
})

describe('current / next / minutes until close', () => {
  it('switches exactly at each window edge', () => {
    for (const e of getEphemeral()) {
      const [h, m] = e.from.split(':').map(Number)
      const start = new Date(Date.UTC(2026, 11, 4, h - 1, m)) // winter: Paris = UTC+1
      const before = new Date(start.getTime() - 60_000)
      expect(currentExhibition(start).id).toBe(e.id)
      expect(currentExhibition(before).id).not.toBe(e.id)
      expect(nextExhibition(before).id).toBe(e.id)
      expect(minutesUntilClose(before)).toBe(1)
    }
  })

  it('wraps around midnight', () => {
    expect(currentExhibition(winter('23:59')).to).toBe('00:00')
    expect(minutesUntilClose(winter('23:59'))).toBe(1)
    expect(currentExhibition(winter('00:00')).from).toBe('00:00')
    expect(nextExhibition(winter('23:30')).from).toBe('00:00')
  })

  it('uses Paris time in summer too', () => {
    expect(currentExhibition(summer('14:30')).from).toBe('14:00')
    expect(minutesUntilClose(summer('14:30'))).toBe(90)
  })
})

describe('validation and formatting', () => {
  const e = (id: string, from: string, to: string): Exhibition => ({ id, title: id, pitch: id, from, to, exhibits: [] })

  it('rejects gaps and overlaps, accepts a window across midnight', () => {
    expect(() => assertFullDay([e('a', '00:00', '12:00'), e('b', '13:00', '00:00')])).toThrow(/No exhibition at 12:00/)
    expect(() => assertFullDay([e('a', '00:00', '13:00'), e('b', '12:00', '00:00')])).toThrow(/overlaps/)
    expect(() => assertFullDay([e('a', '23:00', '11:00'), e('b', '11:00', '23:00')])).not.toThrow()
  })

  it('formats durations in French', () => {
    expect(formatDuration(72)).toBe('1 h 12')
    expect(formatDuration(45)).toBe('45 min')
    expect(formatDuration(120)).toBe('2 h')
  })
})
