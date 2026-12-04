'use client'

import { CanvasTexture, SRGBColorSpace } from 'three'

/** The page's display face (Instrument Serif, self-hosted by next/font), for text drawn on canvases. */
export function displayFont(): string {
  const v = getComputedStyle(document.documentElement).getPropertyValue('--font-instrument').trim()
  return v ? `${v}, Georgia, serif` : 'Georgia, serif'
}
export function monoFont(): string {
  const v = getComputedStyle(document.documentElement).getPropertyValue('--font-plex-mono').trim()
  return v ? `${v}, "Courier New", monospace` : '"Courier New", monospace'
}

/** Labels are drawn at twice their nominal size, so text stays sharp when the visitor walks up to it. */
const SCALE = 2

/**
 * A canvas texture drawn now and redrawn once the web fonts are ready,
 * so labels never stay in the fallback font. `draw` works in nominal units (width × height);
 * the canvas itself is SCALE times larger.
 */
export function textTexture(width: number, height: number, draw: (g: CanvasRenderingContext2D) => void): CanvasTexture {
  const c = document.createElement('canvas')
  c.width = width * SCALE
  c.height = height * SCALE
  const g = c.getContext('2d')!
  const t = new CanvasTexture(c)
  t.colorSpace = SRGBColorSpace
  // three.js clamps this to what the GPU supports: text seen at an angle stays crisp instead of smeared.
  t.anisotropy = 16
  const paint = () => {
    g.setTransform(SCALE, 0, 0, SCALE, 0, 0)
    g.clearRect(0, 0, width, height)
    draw(g)
    t.needsUpdate = true
  }
  paint()
  document.fonts?.ready.then(paint).catch(() => {})
  return t
}

/** A soft round glow (transparent edges), reused for lamp light on the walls. */
let glow: CanvasTexture | null = null
export function glowTexture(): CanvasTexture {
  if (glow) return glow
  glow = textTexture(256, 256, (g) => {
    const r = g.createRadialGradient(128, 110, 4, 128, 128, 128)
    r.addColorStop(0, 'rgba(255,236,200,0.85)')
    r.addColorStop(0.45, 'rgba(255,226,180,0.32)')
    r.addColorStop(1, 'rgba(255,220,170,0)')
    g.fillStyle = r
    g.fillRect(0, 0, 256, 256)
  })
  return glow
}
