'use client'

import { useEffect, useState, useSyncExternalStore } from 'react'
import { readPrefs, writePrefs } from '@/lib/prefs'
import { useCapable, useSystemReducedMotion } from './useCapable'

// No three.js import here: this file ships with the 2D page, the 3D scenes do not.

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
 * Shared state of the immersive views (the hall and the rooms): one saved choice, "Vue immersive" or "Vue 2D".
 * The 3D shows only on a capable device, once the page is idle, and never after a failure.
 */
export function useImmersive() {
  const capable = useCapable()
  const idle = useIdle()
  const systemReduced = useSystemReducedMotion()
  const saved = useSyncExternalStore(noSubscribe, readSavedPrefs, () => null)
  const [chosen, setChosen] = useState<'3d' | '2d' | null>(null)
  const [failed, setFailed] = useState(false)
  const [lobby, stableMemory, motion] = saved?.split('|') ?? []
  const view = chosen ?? (saved ? (lobby as '3d' | '2d') : null)

  const choose = (next: '3d' | '2d') => {
    setChosen(next)
    writePrefs({ ...readPrefs(), lobby: next })
  }

  const can3d = capable === true && !failed
  return {
    view,
    choose,
    can3d,
    show3d: can3d && idle && view === '3d',
    failed,
    fail: () => setFailed(true),
    stable: stableMemory === 'true',
    reduced: motion === 'system' ? systemReduced : motion === 'true',
  }
}

export function ViewToggle({ view, choose }: { view: '3d' | '2d'; choose: (v: '3d' | '2d') => void }) {
  return (
    <div role="group" aria-label="Affichage" className="flex flex-wrap gap-2">
      <button type="button" className="lobby-toggle" aria-pressed={view === '3d'} onClick={() => choose('3d')}>
        Vue immersive
      </button>
      <button type="button" className="lobby-toggle" aria-pressed={view === '2d'} onClick={() => choose('2d')}>
        Vue 2D
      </button>
    </div>
  )
}
