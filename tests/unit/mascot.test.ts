import { describe, expect, it } from 'vitest'
import type { MuseumEvent } from '@/lib/events'
import { react, shouldSpeak, type MascotContext } from '@/components/mascot/reducer'

const ctx: MascotContext = {
  rooms: { espace: { name: 'Espace', tagline: 'Regarder plus loin.' } },
  titles: { 'crispr-cas9': 'Les ciseaux génétiques' },
}

describe('mascot reducer', () => {
  it('reacts to at least 6 distinct states', () => {
    const events: MuseumEvent[] = [
      { type: 'enter-room', room: 'espace' },
      { type: 'idle', seconds: 45 },
      { type: 'memory-low', slug: 'crispr-cas9', integrity: 20 },
      { type: 'tour-step', tour: 'express', step: 1, total: 3 },
      { type: 'tour-done', tour: 'express' },
      { type: 'anomaly-found', id: 'salle-7', found: 1, total: 7 },
      { type: 'not-found', path: '/salles/7' },
      { type: 'exhibit-read', slug: 'crispr-cas9' },
    ]
    const lines = events.map((e) => react(e, ctx))
    expect(lines.every(Boolean)).toBe(true)
    expect(new Set(lines.map((l) => l?.pose)).size).toBeGreaterThanOrEqual(3)
  })

  it('uses the exact memory-low line', () => {
    expect(react({ type: 'memory-low', slug: 'x', integrity: 20 }, ctx)?.text).toBe(
      'Ce souvenir s’efface… lis-le jusqu’au bout pour le sauver !',
    )
  })

  it('introduces the room by name', () => {
    expect(react({ type: 'enter-room', room: 'espace' }, ctx)?.text).toContain('Espace')
    expect(react({ type: 'enter-room', room: 'inconnue' }, ctx)).toBeNull()
  })

  it('offers concrete help when the visitor is idle', () => {
    expect(react({ type: 'idle', seconds: 45 }, ctx)?.actions).toContain('express')
  })

  it('leaves the last tour step to tour-done', () => {
    expect(react({ type: 'tour-step', tour: 'express', step: 3, total: 3 }, ctx)).toBeNull()
  })

  it('respects the intrusion level', () => {
    const normal = react({ type: 'exhibit-read', slug: 'x' }, ctx)!
    const chatty = react({ type: 'view-exhibit', slug: 'crispr-cas9' }, ctx)!
    expect(shouldSpeak(normal, 'discret')).toBe(false)
    expect(shouldSpeak(normal, 'normal')).toBe(true)
    expect(shouldSpeak(chatty, 'normal')).toBe(false)
    expect(shouldSpeak(chatty, 'bavard')).toBe(true)
  })
})
