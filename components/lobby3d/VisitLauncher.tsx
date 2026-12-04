'use client'

import dynamic from 'next/dynamic'
import { useSyncExternalStore } from 'react'
import type { VisitRoom } from '@/lib/museum/visit'
import type { LobbyDoor } from './types'
import { useWebGL } from './useCapable'
import { useImmersive } from './useImmersive'

// No three.js here: this file ships with the page; the visit loads only when the visitor starts it.
const Visit3D = dynamic(() => import('./Visit3D'), {
  ssr: false,
  loading: () => (
    <div className="lobby3d-frame grid place-items-center">
      <p className="text-white">Le musée s&apos;allume…</p>
    </div>
  ),
})

type Props = { rooms: VisitRoom[]; hiddenDoor?: LobbyDoor }

const noSubscribe = () => () => {}
/** `?salle=<id>` from the address bar at load (null on the server). */
const readSalle = () => new URLSearchParams(window.location.search).get('salle')

/**
 * The start of the 3D visit. On a capable device (any browser with WebGL, any screen size)
 * the hall opens at once (three.js loads after the page is shown, never in its first bundle). Elsewhere it
 * explains why and points to the list version below, which always works. `?salle=<id>` opens that room.
 */
export function VisitLauncher({ rooms, hiddenDoor }: Props) {
  // The visit opens on every screen where the browser can draw 3D: no size or pointer limit.
  const capable = useWebGL()
  const { failed, fail, stable, reduced } = useImmersive()
  const can3d = capable === true

  // A deep link (from a room page, or a shared address) opens the visit straight in that room.
  const salle = useSyncExternalStore(noSubscribe, readSalle, () => null)
  const initialRoom = salle && rooms.some((r) => r.id === salle) ? salle : undefined

  if (failed) {
    return (
      <p className="visit3d-note" role="status">
        La visite 3D n&apos;a pas pu démarrer sur cet appareil. Le parcours complet reste disponible en liste ci-dessous.
      </p>
    )
  }

  // Unknown until the browser answers (and on the server): render nothing rather than a wrong message.
  // Without JavaScript, the page's <noscript> note explains the list version instead.
  if (capable === null) return null
  if (!can3d) {
    return (
      <p className="visit3d-note">
        La visite 3D a besoin d&apos;un navigateur qui gère WebGL (l&apos;accélération graphique semble coupée ici). Sur cet appareil, suivez le parcours en liste ci-dessous : il contient les mêmes
        salles et les mêmes œuvres.
      </p>
    )
  }

  return (
    <div className="scroll-mt-4">
      <Visit3D rooms={rooms} hiddenDoor={hiddenDoor} initialRoom={initialRoom} reduced={reduced} stable={stable} onFail={fail} />
    </div>
  )
}
