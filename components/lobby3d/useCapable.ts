'use client'

import { useSyncExternalStore } from 'react'

// No three.js import here: this file ships with the hall, the 3D scene does not.

const QUERY = '(min-width: 1024px) and (pointer: fine)'

function hasWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas')
    return !!(canvas.getContext('webgl2') ?? canvas.getContext('webgl'))
  } catch {
    return false
  }
}

let webgl: boolean | undefined

function capable(): boolean {
  const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true
  if (saveData || !window.matchMedia(QUERY).matches) return false
  webgl ??= hasWebGL()
  return webgl
}

function subscribe(changed: () => void): () => void {
  const media = window.matchMedia(QUERY)
  media.addEventListener('change', changed)
  return () => media.removeEventListener('change', changed)
}

/** True on a device that can show the 3D lobby: WebGL, ≥ 1024px wide, fine pointer, no data saver. Null on the server. */
export function useCapable(): boolean | null {
  return useSyncExternalStore(subscribe, capable, () => null)
}

const MOTION = '(prefers-reduced-motion: reduce)'

/** System "reduce motion" setting, live. False on the server. */
export function useSystemReducedMotion(): boolean {
  return useSyncExternalStore(
    (changed) => {
      const media = window.matchMedia(MOTION)
      media.addEventListener('change', changed)
      return () => media.removeEventListener('change', changed)
    },
    () => window.matchMedia(MOTION).matches,
    () => false,
  )
}
