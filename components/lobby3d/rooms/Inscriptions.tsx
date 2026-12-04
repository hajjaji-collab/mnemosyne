'use client'

import { useEffect, useMemo } from 'react'
import { displayFont, monoFont, textTexture } from '../canvasText'
import { GALLERY, type RoomQuote } from '../types'

const { W, H } = GALLERY

/**
 * The band sits high on the side walls: above the frames and their lamps, under the cornice,
 * and toward the entrance, clear of the plants and cabinets in the back corners.
 */
const BAND = { y: H - 0.72, h: 0.74, length: 6.6, z: 0.6 }
/** Canvas size for the band, in drawing units (textTexture draws it at twice this resolution). */
const CW = 2048
const CH = Math.round((CW * BAND.h) / BAND.length)

/** Relative luminance of a #rrggbb colour (0 = black, 1 = white). */
function luminance(hex: string): number {
  const n = parseInt(hex.slice(1), 16)
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => {
    const s = c / 255
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** Largest font size (down to `min`) at which `text` fits in `width`. */
function fit(g: CanvasRenderingContext2D, text: string, font: (px: number) => string, max: number, min: number, width: number): number {
  let px = max
  for (; px > min; px -= 2) {
    g.font = font(px)
    if (g.measureText(text).width <= width) break
  }
  g.font = font(px)
  return px
}

/** Splits `text` into at most `lines` lines that each fit in `width` with the current font. */
function wrap(g: CanvasRenderingContext2D, text: string, width: number, lines: number): string[] {
  const out: string[] = []
  let line = ''
  for (const word of text.split(' ')) {
    const next = line ? `${line} ${word}` : word
    if (g.measureText(next).width > width && line) {
      out.push(line)
      line = word
    } else line = next
  }
  out.push(line)
  return out.length <= lines ? out : [...out.slice(0, lines - 1), out.slice(lines - 1).join(' ')]
}

/**
 * A frieze panel in the wall's own colour, framed by two thin gilded rules: it hides the décor passing
 * between the letters (roof ribs, fronds), so the text reads cleanly from anywhere in the room.
 */
function rules(g: CanvasRenderingContext2D, gold: string, wall: string) {
  g.fillStyle = wall
  g.fillRect(24, 0, CW - 48, CH)
  g.fillStyle = gold
  g.globalAlpha = 0.85
  g.fillRect(40, 6, CW - 80, 3)
  g.fillRect(40, CH - 9, CW - 80, 3)
  g.globalAlpha = 1
}

/** Lettering with a faint lit edge and a soft shadow, so it reads as carved into the wall. */
function engrave(g: CanvasRenderingContext2D, text: string, x: number, y: number, ink: string, light: boolean) {
  g.fillStyle = light ? 'rgba(255,255,255,0.55)' : 'rgba(0,0,0,0.55)'
  g.fillText(text, x + 1.5, y + 1.5)
  g.fillStyle = ink
  g.fillText(text, x, y)
  // A hairline of the same ink thickens the strokes a little, so thin serif letters read from across the room.
  g.strokeStyle = ink
  g.lineWidth = 0.9
  g.strokeText(text, x, y)
}

type Props = { quote: RoomQuote; wall: string; ink: string; gold: string }

/**
 * The room's epigraph, engraved high on the side walls so it never hides a work:
 * the quote on the right wall, why it belongs here on the left wall. Decorative: the same text is in the HTML.
 */
export function Inscriptions({ quote, wall, ink, gold }: Props) {
  const lightWall = luminance(wall) > 0.35
  // Dark lettering (the room's own dark colour) on light walls, gold on dark walls.
  const colour = lightWall ? ink : gold

  const quoteTexture = useMemo(
    () =>
      textTexture(CW, CH, (g) => {
        rules(g, gold, wall)
        g.textAlign = 'center'
        g.textBaseline = 'alphabetic'
        const line = `« ${quote.text} »`
        const px = fit(g, line, (p) => `italic ${p}px ${displayFont()}`, 78, 44, CW - 160)
        engrave(g, line, CW / 2, CH * 0.5 + px * 0.2, colour, lightWall)
        g.font = `500 24px ${monoFont()}`
        engrave(g, `${quote.author.toUpperCase()}  ·  ${quote.source.toUpperCase()}`, CW / 2, CH - 26, colour, lightWall)
      }),
    [quote, colour, gold, wall, lightWall],
  )
  const meaningTexture = useMemo(
    () =>
      textTexture(CW, CH, (g) => {
        rules(g, gold, wall)
        g.textAlign = 'center'
        g.font = `500 22px ${monoFont()}`
        engrave(g, 'POURQUOI CETTE PHRASE DANS CETTE SALLE', CW / 2, 40, colour, lightWall)
        // The largest size at which the meaning fits on two lines.
        let px = 60
        let lines: string[] = []
        for (; px >= 36; px -= 2) {
          g.font = `${px}px ${displayFont()}`
          lines = wrap(g, quote.meaning, CW - 180, 3)
          if (lines.length <= 2) break
        }
        lines.slice(0, 2).forEach((l, i) => engrave(g, l, CW / 2, 104 + i * (px + 14), colour, lightWall))
      }),
    [quote, colour, gold, wall, lightWall],
  )
  useEffect(
    () => () => {
      quoteTexture.dispose()
      meaningTexture.dispose()
    },
    [quoteTexture, meaningTexture],
  )

  return (
    <>
      {/* Drawn last and over the room's objects: the band is on the room's outer wall, so no wall can ever
          stand in front of it, only the décor (roof ribs, palm fronds), which must never hide the text. */}
      <mesh position={[W / 2 - 0.025, BAND.y, BAND.z]} rotation={[0, -Math.PI / 2, 0]} renderOrder={10}>
        <planeGeometry args={[BAND.length, BAND.h]} />
        <meshBasicMaterial map={quoteTexture} transparent depthWrite={false} depthTest={false} toneMapped={false} />
      </mesh>
      <mesh position={[-W / 2 + 0.025, BAND.y, BAND.z]} rotation={[0, Math.PI / 2, 0]} renderOrder={10}>
        <planeGeometry args={[BAND.length, BAND.h]} />
        <meshBasicMaterial map={meaningTexture} transparent depthWrite={false} depthTest={false} toneMapped={false} />
      </mesh>
    </>
  )
}
