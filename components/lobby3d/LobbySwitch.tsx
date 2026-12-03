'use client'

import dynamic from 'next/dynamic'
import { useEffect, useState, useSyncExternalStore, type ReactNode } from 'react'
import { readPrefs, writePrefs } from '@/lib/prefs'
import type { LobbyDoor } from './types'
import { useCapable, useSystemReducedMotion } from './useCapable'

// The scene and three.js load in their own chunk, only when this component asks for them.
const Lobby3D = dynamic(() => import('./Lobby3D'), {
  ssr: false,
  loading: () => <LobbyPlaceholder />,
})

function LobbyPlaceholder() {
  return (
    <div className="lobby3d-frame grid place-items-center">
      <p className="text-white">Le hall immersif s&apos;allume…</p>
    </div>
  )
}

const noSubscribe = () => () => {}
/** A primitive snapshot (stable between calls): "lobby|stableMemory|reducedMotion". */
const readSavedPrefs = () => {
  const p = readPrefs()
  return `${p.lobby}|${p.stableMemory}|${p.reducedMotion}`
}

/** Waits until the browser is idle, so the 3D never competes with the first paint. */
function useIdle(): boolean {
  const [idle, setIdle] = useState(false)
  useEffect(() => {
    if ('requestIdleCallback' in window) {
      const id = window.requestIdleCallback(() => setIdle(true), { timeout: 3000 })
      return () => window.cancelIdleCallback(id)
    }
    const id = setTimeout(() => setIdle(true), 1500)
    return () => clearTimeout(id)
  }, [])
  return idle
}

/**
 * The hall's plan: the server-rendered 2D plan (children) always comes first.
 * On a capable device, once idle, it swaps in the immersive 3D lobby unless the visitor chose "Vue 2D".
 */
export function LobbySwitch({ doors, children }: { doors: LobbyDoor[]; children: ReactNode }) {
  const capable = useCapable()
  const idle = useIdle()
  const systemReduced = useSystemReducedMotion()
  // Saved settings, read once hydrated (null on the server). A click overrides the saved view.
  const saved = useSyncExternalStore(noSubscribe, readSavedPrefs, () => null)
  const [chosen, setChosen] = useState<'3d' | '2d' | null>(null)
  const [failed, setFailed] = useState(false)
  const [lobby, stableMemory, motion] = saved?.split('|') ?? []
  const view = chosen ?? (saved ? (lobby as '3d' | '2d') : null)
  const stable = stableMemory === 'true'
  const reduced = motion === 'system' ? systemReduced : motion === 'true'

  const choose = (next: '3d' | '2d') => {
    setChosen(next)
    writePrefs({ ...readPrefs(), lobby: next })
  }

  const can3d = capable === true && !failed
  const show3d = can3d && idle && view === '3d'

  return (
    <div className="grid gap-3">
      {can3d && view !== null && (
        <div role="group" aria-label="Affichage du plan" className="flex flex-wrap gap-2">
          <button type="button" className="lobby-toggle" aria-pressed={view === '3d'} onClick={() => choose('3d')}>
            Vue immersive
          </button>
          <button type="button" className="lobby-toggle" aria-pressed={view === '2d'} onClick={() => choose('2d')}>
            Vue 2D
          </button>
        </div>
      )}
      {show3d ? (
        <Lobby3D doors={doors} reduced={reduced} stable={stable} onFail={() => setFailed(true)} />
      ) : (
        children
      )}
      {failed && (
        <p className="text-muted" role="status">
          Le hall immersif n&apos;a pas pu s&apos;afficher : voici le plan.
        </p>
      )}
    </div>
  )
}
