'use client'

import { usePathname } from 'next/navigation'
import { locate, type LocationContext, type MuseumLocation } from '@/lib/museum/location'

// "Vous êtes ici": a small tilted plan of the museum, shown under the header on every page.
// The plan mirrors the 3D hall: a hexagonal hall in the middle, the six rooms around it in the same
// order as the doors (room 1 at the top, then clockwise), and a ring of wings (frise, visites, livre d'or…).
// It is decoration (aria-hidden); the text next to it says the same thing in words.

const C = 50
const R_HALL = 13
const R_ROOM = 38
const R_WING_IN = 41
const R_WING_OUT = 47

const point = (r: number, deg: number) => {
  const a = (deg * Math.PI) / 180
  return `${(C + r * Math.cos(a)).toFixed(2)},${(C + r * Math.sin(a)).toFixed(2)}`
}
const hexagon = (r: number) => Array.from({ length: 6 }, (_, k) => point(r, -120 + 60 * k)).join(' ')
/** Room k's slice: between the hall and the outer edge, centred on its door (k × 60°, room 0 at the top). */
const slice = (k: number) => {
  const a = -90 + 60 * k
  return [point(R_HALL + 1.5, a - 30), point(R_ROOM, a - 30), point(R_ROOM, a + 30), point(R_HALL + 1.5, a + 30)].join(' ')
}
/** Where the marker stands for a place. */
const marker = (place: MuseumLocation, index: number) => {
  if (place.zone === 'hall') return { x: C, y: C }
  if (place.zone === 'aile') return { x: C, y: C - (R_WING_IN + R_WING_OUT) / 2 }
  const a = ((-90 + 60 * index) * Math.PI) / 180
  const r = (R_HALL + R_ROOM) / 2 + 2
  return { x: C + r * Math.cos(a), y: C + r * Math.sin(a) }
}

export function YouAreHere({ ctx }: { ctx: LocationContext }) {
  const pathname = usePathname()
  return <YouAreHereView ctx={ctx} place={locate(pathname, ctx)} />
}

/** Static version for the Suspense fallback and for tests: no pathname needed. */
export function YouAreHereView({ ctx, place }: { ctx: LocationContext; place: MuseumLocation }) {
  const index = ctx.rooms.findIndex((r) => r.id === place.zone)
  const m = marker(place, index)
  return (
    <div className="where">
      <div className="where-map" aria-hidden="true">
        <svg viewBox="0 0 100 100" className="where-plane">
          {/* The wings: a ring around the rooms */}
          <polygon points={hexagon(R_WING_OUT)} className={`where-wing ${place.zone === 'aile' ? 'is-here' : ''}`} />
          <polygon points={hexagon(R_WING_IN)} className="where-gap" />
          {ctx.rooms.map((r, k) => (
            <polygon
              key={r.id}
              points={slice(k)}
              fill={r.colour}
              className={`where-room ${place.zone === r.id ? 'is-here' : ''}`}
            />
          ))}
          <polygon points={hexagon(R_HALL)} className={`where-hall ${place.zone === 'hall' ? 'is-here' : ''}`} />
          <g className="where-pin" transform={`translate(${m.x.toFixed(2)} ${m.y.toFixed(2)})`}>
            <circle r="6.5" className="where-pin-halo" />
            <circle r="3.4" className="where-pin-dot" />
          </g>
        </svg>
      </div>
      <p className="where-text">
        <span className="where-eyebrow">Vous êtes ici</span>
        <span className="sr-only"> : </span>
        <span className="where-label">
          <span className="where-swatch" aria-hidden="true" style={{ background: place.colour }} />
          {place.label}
        </span>
        {place.detail && (
          <>
            <span className="sr-only">, </span>
            <span className="where-detail">{place.detail}</span>
          </>
        )}
      </p>
    </div>
  )
}
