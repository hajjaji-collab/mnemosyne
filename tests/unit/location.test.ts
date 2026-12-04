import { describe, expect, it } from 'vitest'
import { getExhibits } from '@/lib/museum/catalogue'
import { locate } from '@/lib/museum/location'
import { getLocationContext } from '@/lib/museum/locationContext'

const ctx = getLocationContext()

describe('locate', () => {
  it('places the hall and the room list in the hall', () => {
    expect(locate('/', ctx)).toMatchObject({ zone: 'hall', label: 'Le grand hall' })
    expect(locate('/salles', ctx).zone).toBe('hall')
    expect(locate('/salles/', ctx).zone).toBe('hall')
    expect(locate('/index', ctx).label).toBe('Le grand hall')
    expect(locate('', ctx).label).toBe('Le grand hall')
  })

  it('lights up a room, and the room of an exhibit', () => {
    expect(locate('/salles/espace', ctx)).toMatchObject({ zone: 'espace', label: 'Salle III · Espace' })
    expect(locate('/salles/vivant/filtre/fait', ctx).zone).toBe('vivant')
    const crispr = getExhibits().find((e) => e.slug === 'crispr-cas9')!
    expect(locate('/oeuvres/crispr-cas9', ctx)).toMatchObject({ zone: crispr.room, detail: 'Une œuvre de la salle' })
  })

  it('puts every other page in a named wing', () => {
    expect(locate('/frise', ctx)).toMatchObject({ zone: 'aile', label: 'La frise' })
    expect(locate('/visites', ctx).label).toBe('Les visites guidées')
    expect(locate('/visites/express/2', ctx).label).toBe('Visite guidée')
    expect(locate('/visite-3d', ctx).label).toBe('La visite 3D')
    expect(locate('/copilote/comment-ca-marche', ctx).detail).toBe('Comment il fonctionne')
  })

  it('treats unknown places, including Salle 7, as an unknown corridor', () => {
    expect(locate('/salles/7', ctx).label).toBe('Un couloir inconnu')
    expect(locate('/oeuvres/nope', ctx).label).toBe('Un couloir inconnu')
    expect(locate('/frisette', ctx).label).toBe('Un couloir inconnu')
  })

  it('knows the room of every exhibit', () => {
    for (const e of getExhibits()) expect(locate(`/oeuvres/${e.slug}`, ctx).zone).toBe(e.room)
  })
})
