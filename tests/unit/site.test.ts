import { afterEach, describe, expect, it, vi } from 'vitest'
import { getCredits, getExhibits, getNeighbours } from '@/lib/museum/catalogue'
import { absoluteUrl, shareLinks, siteUrl } from '@/lib/site'

afterEach(() => vi.unstubAllEnvs())

describe('site urls', () => {
  it('uses SITE_URL without a trailing slash', () => {
    vi.stubEnv('SITE_URL', 'https://musee.example/')
    expect(siteUrl()).toBe('https://musee.example')
    expect(absoluteUrl('/oeuvres/x')).toBe('https://musee.example/oeuvres/x')
    expect(absoluteUrl('frise')).toBe('https://musee.example/frise')
  })

  it('builds share links for 3 networks with the URL encoded', () => {
    const links = shareLinks('Les ciseaux génétiques', 'https://musee.example/oeuvres/crispr-cas9')
    expect(links.map((l) => l.network)).toEqual(['Mastodon', 'Bluesky', 'LinkedIn'])
    for (const l of links) {
      expect(l.href.startsWith('https://')).toBe(true)
      expect(l.href).toContain(encodeURIComponent('https://musee.example/oeuvres/crispr-cas9'))
    }
  })
})

describe('exhibit page data', () => {
  it('lists one credit per exhibit', () => {
    const credits = getCredits()
    expect(credits).toHaveLength(getExhibits().length)
    expect(credits.every((c) => c.credit.length > 0)).toBe(true)
  })

  it('neighbours stay in the same room', () => {
    for (const e of getExhibits()) {
      const { prev, next } = getNeighbours(e.slug)
      for (const n of [prev, next]) if (n) expect(n.room).toBe(e.room)
    }
  })
})
