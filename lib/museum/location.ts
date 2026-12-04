// "Where am I in the museum?" — maps a page address to a place in the museum.
// Used by the "Vous êtes ici" plan on every page and by the 3D hallway between pages.
// Pure and safe in the browser: no file access here. The layout builds the context on the server
// with getLocationContext (lib/museum/locationContext.ts) and passes it down as a prop.

import type { RoomId } from './catalogue'

export type LocationRoom = { id: RoomId; name: string; numeral: string; colour: string }

export type LocationContext = {
  rooms: LocationRoom[]
  /** Exhibit slug → its room, so an exhibit page lights up its room on the plan. */
  exhibitRoom: Record<string, RoomId>
}

export type MuseumLocation = {
  /** What the plan lights up: the central hall, one of the six rooms, or one of the wings around them. */
  zone: 'hall' | 'aile' | RoomId
  /** Short name of the place: "Salle III · Espace", "La frise". */
  label: string
  /** One line under it: "Une œuvre de la salle", "Les visites guidées"… Empty when the label says it all. */
  detail: string
  /** Colour of the place: the room's colour, or brass for the hall and the wings. */
  colour: string
}

const BRASS = '#c8913a'

/**
 * The wings: every page that is not the hall or a room. A prefix matches itself and the pages below it;
 * with `below`, only the pages below it. The first match wins, so longer prefixes come first.
 */
const WINGS: { prefix: string; label: string; detail: string; below?: true }[] = [
  { prefix: '/copilote/comment-ca-marche', label: 'Le copilote', detail: 'Comment il fonctionne' },
  { prefix: '/copilote', label: 'Le copilote', detail: 'Préparer sa visite avec Mnémo' },
  { prefix: '/visite-3d', label: 'La visite 3D', detail: 'Le hall et les salles en trois dimensions' },
  { prefix: '/visites', label: 'Visite guidée', detail: 'Une étape du parcours', below: true },
  { prefix: '/visites', label: 'Les visites guidées', detail: 'Trois parcours commentés' },
  { prefix: '/frise', label: 'La frise', detail: 'De 2006 à 2046' },
  { prefix: '/expositions', label: 'Les expositions', detail: 'Une nouvelle toutes les deux heures' },
  { prefix: '/souvenirs', label: 'Le livre d’or', detail: 'Les souvenirs des visiteurs' },
  { prefix: '/stats', label: 'La fréquentation', detail: 'Pages vues, sans traceur' },
  { prefix: '/jury', label: 'L’accueil du jury', detail: 'Où trouver chaque défi' },
  { prefix: '/credits', label: 'Les crédits', detail: 'Images, polices et sources' },
  { prefix: '/accessibilite', label: 'L’accessibilité', detail: 'Déclaration et réglages' },
  { prefix: '/confidentialite', label: 'La confidentialité', detail: 'Vos données' },
  { prefix: '/mentions-legales', label: 'Les mentions légales', detail: 'Qui édite le musée' },
]

function roomPlace(room: LocationRoom, detail: string): MuseumLocation {
  return { zone: room.id, label: `Salle ${room.numeral} · ${room.name}`, detail, colour: room.colour }
}

/** Where a page address is in the museum. Unknown addresses are "un couloir inconnu" (the 404 plays along). */
export function locate(pathname: string, ctx: LocationContext): MuseumLocation {
  const trimmed = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname
  // The hall can be prerendered as "/index" on some hosts (Vercel): it is still the hall.
  const path = trimmed === '' || trimmed === '/index' ? '/' : trimmed
  if (path === '/') return { zone: 'hall', label: 'Le grand hall', detail: 'Six portes, de 2006 à 2046', colour: BRASS }
  if (path === '/salles') return { zone: 'hall', label: 'Les six salles', detail: 'Le plan du musée', colour: BRASS }

  const room = path.match(/^\/salles\/([^/]+)/)?.[1]
  if (room) {
    const r = ctx.rooms.find((x) => x.id === room)
    return r ? roomPlace(r, 'Les souvenirs de la salle') : unknown()
  }

  const slug = path.match(/^\/oeuvres\/([^/]+)$/)?.[1]
  if (slug) {
    const r = ctx.rooms.find((x) => x.id === ctx.exhibitRoom[slug])
    return r ? roomPlace(r, 'Une œuvre de la salle') : unknown()
  }

  const wing = WINGS.find((w) => (!w.below && path === w.prefix) || path.startsWith(`${w.prefix}/`))
  if (wing) return { zone: 'aile', label: wing.label, detail: wing.detail, colour: BRASS }
  return unknown()
}

function unknown(): MuseumLocation {
  return { zone: 'aile', label: 'Un couloir inconnu', detail: 'Il n’était pas sur les plans…', colour: '#8a8f9e' }
}
