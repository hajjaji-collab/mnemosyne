'use client'

import dynamic from 'next/dynamic'
import type { ReactNode } from 'react'
import type { LobbyDoor } from './types'
import { useImmersive, ViewToggle } from './useImmersive'

// The scene and three.js load in their own chunk, only when this component asks for them.
const Lobby3D = dynamic(() => import('./Lobby3D'), {
  ssr: false,
  loading: () => (
    <div className="lobby3d-frame grid place-items-center">
      <p className="text-white">Le hall immersif s&apos;allume…</p>
    </div>
  ),
})

/**
 * The hall's plan: the server-rendered 2D plan (children) always comes first.
 * On a capable device, once idle, it swaps in the immersive 3D lobby unless the visitor chose "Vue 2D".
 */
export function LobbySwitch({ doors, children }: { doors: LobbyDoor[]; children: ReactNode }) {
  const { view, choose, can3d, show3d, failed, fail, stable, reduced } = useImmersive()
  return (
    <div className="grid gap-3">
      {can3d && view !== null && <ViewToggle view={view} choose={choose} />}
      {show3d ? <Lobby3D doors={doors} reduced={reduced} stable={stable} onFail={fail} /> : children}
      {failed && (
        <p className="text-muted" role="status">
          Le hall immersif n&apos;a pas pu s&apos;afficher : voici le plan.
        </p>
      )}
    </div>
  )
}
