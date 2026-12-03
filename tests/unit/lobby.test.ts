import { describe, expect, it } from 'vitest'
import { averageIntegrity, peek, seedIntegrity } from '@/lib/museum/integrity'
import { defaultPrefs, motionReduced, normalisePrefs } from '@/lib/prefs'

const HOUR = 3_600_000

describe('room integrity (3D lobby doors)', () => {
  it('counts unseen exhibits at their seed value without recording them', () => {
    const state = {}
    expect(peek(state, 'crispr-cas9', 0)).toBe(seedIntegrity('crispr-cas9'))
    expect(state).toEqual({})
  })

  it('averages a room, decaying restored exhibits', () => {
    const state = { a: { v: 100, t: 0 }, b: { v: 100, t: 0 } }
    expect(averageIntegrity(state, ['a', 'b'], 0)).toBe(100)
    expect(averageIntegrity(state, ['a', 'b'], 5 * HOUR)).toBe(60)
  })

  it('treats an empty room as clear', () => {
    expect(averageIntegrity({}, [], 0)).toBe(100)
  })
})

describe('lobby preference', () => {
  it('defaults to 3d and keeps a 2d choice', () => {
    expect(normalisePrefs({}).lobby).toBe('3d')
    expect(normalisePrefs({ lobby: '2d' }).lobby).toBe('2d')
    expect(normalisePrefs({ lobby: 'vr' }).lobby).toBe('3d')
  })

  it('lets the explicit motion setting win over the system', () => {
    expect(motionReduced(defaultPrefs, true)).toBe(true)
    expect(motionReduced(defaultPrefs, false)).toBe(false)
    expect(motionReduced({ ...defaultPrefs, reducedMotion: false }, true)).toBe(false)
    expect(motionReduced({ ...defaultPrefs, reducedMotion: true }, false)).toBe(true)
  })
})
