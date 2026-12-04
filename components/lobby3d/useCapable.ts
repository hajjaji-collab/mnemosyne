'use client'

import { useSyncExternalStore } from 'react'

// No three.js import here: this file ships with the hall, the 3D scene does not.

// Any computer or tablet: Windows zoom often makes a laptop narrower than 1024 CSS px, and touchscreen
// laptops report a coarse pointer, so neither is required. Phones keep the 2D version.
const QUERY = '(min-width: 768px)'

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

/** True on a device that can show the 3D lobby: WebGL, ≥ 768px wide, no data saver. Null on the server. */
export function useCapable(): boolean | null {
  return useSyncExternalStore(subscribe, capable, () => null)
}

const noSubscribe = () => () => {}
const webglOnly = () => (webgl ??= hasWebGL())

/** True when the browser can draw 3D at all (WebGL), whatever the screen size. Null on the server. */
export function useWebGL(): boolean | null {
  return useSyncExternalStore(noSubscribe, webglOnly, () => null)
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
