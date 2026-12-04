'use client'

import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three'

// Procedural textures drawn on a canvas: no image files, no network requests.

export type FloorKind = 'marble' | 'planks' | 'tiles' | 'stars' | 'grid' | 'mosaic' | 'parquet'

function make(size: number, draw: (g: CanvasRenderingContext2D, s: number) => void, repeat: number): CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const g = canvas.getContext('2d')!
  draw(g, size)
  const t = new CanvasTexture(canvas)
  t.wrapS = t.wrapT = RepeatWrapping
  t.repeat.set(repeat, repeat)
  t.colorSpace = SRGBColorSpace
  t.anisotropy = 16 // three clamps it to what the GPU allows; keeps tiles crisp at grazing angles
  return t
}

/** A seeded pseudo-random generator, so textures look the same on every visit. */
function rng(seed: number) {
  let s = seed
  return () => (s = (s * 16807) % 2147483647) / 2147483647
}

export function floorTexture(kind: FloorKind, a: string, b: string): CanvasTexture {
  const r = rng(7)
  switch (kind) {
    case 'marble':
      // Classical checkerboard marble with faint veins.
      return make(256, (g, s) => {
        const h = s / 2
        for (let i = 0; i < 2; i++)
          for (let j = 0; j < 2; j++) {
            g.fillStyle = (i + j) % 2 ? b : a
            g.fillRect(i * h, j * h, h, h)
          }
        g.strokeStyle = 'rgba(255,255,255,0.18)'
        g.lineWidth = 1
        for (let k = 0; k < 10; k++) {
          g.beginPath()
          g.moveTo(r() * s, r() * s)
          g.bezierCurveTo(r() * s, r() * s, r() * s, r() * s, r() * s, r() * s)
          g.stroke()
        }
      }, 6)
    case 'planks':
    case 'parquet':
      return make(256, (g, s) => {
        const rows = kind === 'parquet' ? 8 : 6
        const h = s / rows
        for (let y = 0; y < rows; y++) {
          let x = -r() * s * 0.5
          while (x < s) {
            const w = s * (0.3 + r() * 0.4)
            g.fillStyle = r() > 0.5 ? a : b
            g.fillRect(x, y * h, w - 2, h - 2)
            x += w
          }
        }
      }, 5)
    case 'tiles':
      return make(256, (g, s) => {
        g.fillStyle = b
        g.fillRect(0, 0, s, s)
        const n = 4
        const t = s / n
        for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
          g.fillStyle = a
          g.fillRect(i * t + 2, j * t + 2, t - 4, t - 4)
        }
        g.strokeStyle = b
        g.lineWidth = 3
        g.beginPath()
        g.arc(s / 2, s / 2, s / 3, 0, Math.PI * 2)
        g.stroke()
      }, 4)
    case 'stars':
      return make(512, (g, s) => {
        g.fillStyle = a
        g.fillRect(0, 0, s, s)
        for (let k = 0; k < 220; k++) {
          g.fillStyle = `rgba(255,255,255,${0.3 + r() * 0.7})`
          g.fillRect(r() * s, r() * s, r() > 0.9 ? 2 : 1, r() > 0.9 ? 2 : 1)
        }
        g.strokeStyle = b
        g.lineWidth = 2
        g.beginPath()
        g.arc(s / 2, s / 2, s * 0.42, 0, Math.PI * 2)
        g.stroke()
      }, 2)
    case 'grid':
      return make(256, (g, s) => {
        g.fillStyle = a
        g.fillRect(0, 0, s, s)
        g.strokeStyle = b
        g.lineWidth = 2
        for (let k = 0; k <= 4; k++) {
          g.beginPath()
          g.moveTo((k * s) / 4, 0)
          g.lineTo((k * s) / 4, s)
          g.moveTo(0, (k * s) / 4)
          g.lineTo(s, (k * s) / 4)
          g.stroke()
        }
      }, 8)
    case 'mosaic':
      return make(256, (g, s) => {
        const n = 16
        const t = s / n
        for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
          const ring = Math.max(Math.abs(i - n / 2 + 0.5), Math.abs(j - n / 2 + 0.5))
          g.fillStyle = Math.floor(ring) % 3 === 0 ? a : r() > 0.5 ? b : '#e9d6c4'
          g.fillRect(i * t + 1, j * t + 1, t - 2, t - 2)
        }
      }, 3)
  }
}

/** Shown on a frame whose image isn't in public/ yet. */
export function restoringTexture(title: string, colour: string): CanvasTexture {
  return make(512, (g, s) => {
    g.fillStyle = '#efe8dc'
    g.fillRect(0, 0, s, s)
    g.strokeStyle = colour
    g.globalAlpha = 0.25
    for (let k = -s; k < s * 2; k += 22) {
      g.beginPath()
      g.moveTo(k, 0)
      g.lineTo(k - s, s)
      g.stroke()
    }
    g.globalAlpha = 1
    g.fillStyle = '#3a3428'
    g.textAlign = 'center'
    g.font = '600 38px Georgia, serif'
    g.fillText('Souvenir en restauration', s / 2, s / 2 - 10)
    g.font = '24px Georgia, serif'
    g.fillText(title.length > 34 ? `${title.slice(0, 33)}…` : title, s / 2, s / 2 + 34)
  }, 1)
}

/** Damask wallpaper for the cabinet of curiosities: a repeating medallion. */
export function damaskTexture(base: string, ink: string): CanvasTexture {
  const t = make(256, (g, s) => {
    g.fillStyle = base
    g.fillRect(0, 0, s, s)
    g.strokeStyle = ink
    g.fillStyle = ink
    g.lineWidth = 3
    const medallion = (cx: number, cy: number, r: number) => {
      g.beginPath()
      g.ellipse(cx, cy, r * 0.55, r, 0, 0, Math.PI * 2)
      g.stroke()
      g.beginPath()
      g.ellipse(cx, cy, r * 0.25, r * 0.5, 0, 0, Math.PI * 2)
      g.fill()
      for (const dy of [-1, 1]) {
        g.beginPath()
        g.moveTo(cx, cy + dy * r)
        g.quadraticCurveTo(cx + r * 0.6, cy + dy * r * 1.3, cx, cy + dy * r * 1.6)
        g.quadraticCurveTo(cx - r * 0.6, cy + dy * r * 1.3, cx, cy + dy * r)
        g.stroke()
      }
    }
    medallion(s / 2, s / 2, s * 0.22)
    for (const [x, y] of [[0, 0], [s, 0], [0, s], [s, s]]) medallion(x, y, s * 0.22)
  }, 1)
  t.repeat.set(5, 2)
  return t
}
