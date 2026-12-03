import { describe, expect, it } from 'vitest'
import { checkMemory, isBlocked } from '@/lib/db/memories'
import { isSitePath } from '@/lib/db/stats'

describe('guestbook validation', () => {
  it('accepts a normal memory with an optional pseudonym', () => {
    expect(checkMemory({ text: 'En 2040, on a guéri la maladie de ma grand-mère.' })).toMatchObject({ ok: true })
    expect(checkMemory({ text: 'Des forêts partout', author: 'Lina' })).toMatchObject({ ok: true })
  })
  it('rejects too short, too long, extra fields', () => {
    expect(checkMemory({ text: 'ab' }).ok).toBe(false)
    expect(checkMemory({ text: 'x'.repeat(281) }).ok).toBe(false)
    expect(checkMemory({ text: 'bonjour', author: 'x'.repeat(41) }).ok).toBe(false)
    expect(checkMemory({ text: 'bonjour', hidden: true }).ok).toBe(false)
  })
  it('filters bad words (with accents or leetspeak) and links', () => {
    expect(isBlocked('Quel ENCULÉ')).toBe(true)
    expect(isBlocked('sh1t happens')).toBe(true)
    expect(isBlocked('va sur https://spam.example')).toBe(true)
    expect(isBlocked('Une computation magnifique')).toBe(false)
  })
})

describe('counter paths', () => {
  it('counts only real routes', () => {
    for (const p of ['/', '/frise', '/salles/espace', '/oeuvres/crispr-cas9', '/visites/express/2', '/stats']) {
      expect(isSitePath(p)).toBe(true)
    }
    for (const p of ['/salles/7', '/oeuvres/nope', '/visites/express/99', '/admin', '/api/hit', '/' + 'a'.repeat(200)]) {
      expect(isSitePath(p)).toBe(false)
    }
  })
})
