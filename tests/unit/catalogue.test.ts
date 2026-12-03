import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import {
  getExhibit,
  getExhibits,
  getNeighbours,
  getRooms,
  getTimeline,
  loadCatalogue,
} from '@/lib/museum/catalogue'

describe('catalogue (real content)', () => {
  it('loads and validates every content file', () => {
    const { rooms, exhibits } = loadCatalogue()
    expect(rooms).toHaveLength(6)
    expect(exhibits.length).toBeGreaterThanOrEqual(3)
  })

  it('returns rooms in floor order', () => {
    expect(getRooms().map((r) => r.id)).toEqual(['vivant', 'climat', 'espace', 'numerique', 'societe', 'curiosites'])
  })

  it('finds an exhibit by slug and filters by room and kind', () => {
    expect(getExhibit('crispr-cas9')?.who).toContain('Charpentier')
    expect(getExhibit('nope')).toBeUndefined()
    expect(getExhibits({ room: 'vivant' }).every((e) => e.room === 'vivant')).toBe(true)
    expect(getExhibits({ kind: 'futur' }).every((e) => e.kind === 'futur')).toBe(true)
  })

  it('builds a timeline sorted by year', () => {
    const years = getTimeline().map((y) => y.year)
    expect(years).toEqual([...years].sort((a, b) => a - b))
  })

  it('returns no neighbours for an unknown slug', () => {
    expect(getNeighbours('nope')).toEqual({})
  })
})

describe('catalogue validation', () => {
  let dir: string | undefined
  afterEach(() => {
    if (dir) fs.rmSync(dir, { recursive: true, force: true })
    dir = undefined
  })

  function fixture(frontmatter: string): string {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mnemo-'))
    fs.copyFileSync(path.join(process.cwd(), 'content/rooms.yml'), path.join(dir, 'rooms.yml'))
    fs.copyFileSync(path.join(process.cwd(), 'content/anomalies.yml'), path.join(dir, 'anomalies.yml'))
    fs.mkdirSync(path.join(dir, 'exhibits'))
    const body = 'Un texte suffisamment long pour passer la validation du corps de la fiche.'
    fs.writeFileSync(path.join(dir, 'exhibits', 'test-oeuvre.md'), `---\n${frontmatter}\n---\n${body}\n`)
    return dir
  }

  const valid = [
    'slug: test-oeuvre',
    'title: Une oeuvre',
    'year: 2030',
    'room: espace',
    'kind: futur',
    'who: Quelqu’un',
    'falc: Un résumé simple.',
    'image: /exhibits/test.webp',
    'alt: Une description assez longue de l’image.',
    'credit: Équipe',
  ]

  it('accepts a valid exhibit', () => {
    expect(loadCatalogue(fixture(valid.join('\n'))).exhibits).toHaveLength(1)
  })

  it('fails with the file name when alt is missing', () => {
    const d = fixture(valid.filter((l) => !l.startsWith('alt:')).join('\n'))
    expect(() => loadCatalogue(d)).toThrow(/exhibits\/test-oeuvre\.md[\s\S]*alt/)
  })

  it('requires a source for a real fact', () => {
    const d = fixture(valid.map((l) => (l === 'kind: futur' ? 'kind: fait' : l)).join('\n'))
    expect(() => loadCatalogue(d)).toThrow(/a real fact needs a source/)
  })

  it('rejects a year out of range unless it is an anomaly', () => {
    const late = valid.map((l) => (l === 'year: 2030' ? 'year: 2051' : l))
    expect(() => loadCatalogue(fixture(late.join('\n')))).toThrow(/year out of range/)
    fs.rmSync(dir!, { recursive: true, force: true })
    expect(loadCatalogue(fixture([...late, 'anomaly: annee-2051'].join('\n'))).exhibits[0].year).toBe(2051)
  })

  it('rejects an anomaly id that is not in the registry', () => {
    const d = fixture([...valid, 'anomaly: inconnue'].join('\n'))
    expect(() => loadCatalogue(d)).toThrow(/test-oeuvre\.md[\s\S]*unknown id "inconnue"/)
  })
})
