'use client'

import dynamic from 'next/dynamic'
import Link from 'next/link'
import type { GalleryRoom, GalleryWork } from './types'
import { useImmersive, ViewToggle } from './useImmersive'

const Room3D = dynamic(() => import('./Room3D'), {
  ssr: false,
  loading: () => (
    <div className="lobby3d-frame grid place-items-center">
      <p className="text-white">La salle s&apos;éclaire…</p>
    </div>
  ),
})

/**
 * The room's immersive gallery, an extra layer above the exhibit grid (which always stays).
 * Shown only on a capable device, once idle, when the visitor's saved view is "Vue immersive".
 */
export function RoomSwitch({ room, works }: { room: GalleryRoom; works: GalleryWork[] }) {
  const { view, choose, can3d, show3d, failed, fail, stable, reduced } = useImmersive()
  if (!can3d && !failed) return null
  if (works.length === 0) return null
  return (
    <section aria-labelledby="titre-galerie" className="grid gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="titre-galerie" className="text-2xl">
          La galerie en immersion
        </h2>
        <div className="flex flex-wrap items-center gap-3">
          <Link href={`/visite-3d?salle=${room.id}`}>Continuer dans la visite 3D</Link>
          {can3d && view !== null && <ViewToggle view={view} choose={choose} />}
        </div>
      </div>
      {show3d && <Room3D room={room} works={works} reduced={reduced} stable={stable} onFail={fail} />}
      {failed && (
        <p className="text-muted" role="status">
          La galerie immersive n&apos;a pas pu s&apos;afficher : les souvenirs sont listés ci-dessous.
        </p>
      )}
    </section>
  )
}
