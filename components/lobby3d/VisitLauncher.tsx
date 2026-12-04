'use client'

import dynamic from 'next/dynamic'
import { useRef, useState, useSyncExternalStore } from 'react'
import type { VisitRoom } from '@/lib/museum/visit'
import type { LobbyDoor } from './types'
import { useCapable } from './useCapable'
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
 * The start of the 3D visit. On a capable device (WebGL, ≥ 1024 px, mouse or trackpad, no data saver)
 * it offers a big "Entrer" button; three.js loads only after that click. Elsewhere it explains why
 * and points to the list version below, which always works. A link with `?salle=<id>` starts at once.
 */
export function VisitLauncher({ rooms, hiddenDoor }: Props) {
  const capable = useCapable()
  const { can3d, failed, fail, stable, reduced } = useImmersive()
  const [clicked, setClicked] = useState(false)
  const box = useRef<HTMLDivElement>(null)

  // A deep link (from a room page, or a shared address) opens the visit straight in that room.
  const salle = useSyncExternalStore(noSubscribe, readSalle, () => null)
  const initialRoom = salle && rooms.some((r) => r.id === salle) ? salle : undefined
  const started = clicked || (initialRoom !== undefined && can3d)

  const start = () => {
    setClicked(true)
    // Bring the visit into view; the scene itself never moves the page afterwards.
    requestAnimationFrame(() => box.current?.scrollIntoView({ block: 'start', behavior: reduced ? 'auto' : 'smooth' }))
  }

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
        La visite 3D s&apos;ouvre sur un ordinateur : écran d&apos;au moins 1 024 pixels de large, souris ou pavé tactile,
        et un navigateur qui gère WebGL. Sur cet appareil, suivez le parcours en liste ci-dessous : il contient les mêmes
        salles et les mêmes œuvres.
      </p>
    )
  }

  return (
    <div ref={box} className="scroll-mt-4">
      {started ? (
        <Visit3D rooms={rooms} hiddenDoor={hiddenDoor} initialRoom={initialRoom} reduced={reduced} stable={stable} onFail={fail} />
      ) : (
        <div className="visit3d-start canto-dark">
          <button type="button" className="btn visit3d-go" onClick={start}>
            Entrer dans le musée en 3D
          </button>
          <p className="m-0 text-sm text-muted">Environ 1 Mo à charger, une seule fois. Aucun son.</p>
        </div>
      )}
    </div>
  )
}
