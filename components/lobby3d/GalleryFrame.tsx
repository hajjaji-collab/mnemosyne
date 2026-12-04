'use client'

import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Color, SRGBColorSpace, TextureLoader, type CanvasTexture, type MeshBasicMaterial, type Texture } from 'three'
import { displayFont, glowTexture, monoFont, textTexture } from './canvasText'
import { restoringTexture } from './textures'
import type { GalleryWork } from './types'

// The exhibit images are 1200x750: frames share their 8:5 shape, so nothing is cropped.
const W = 1.9
const H = 1.1875

type Props = {
  work: GalleryWork
  position: [number, number, number]
  rotationY: number
  colour: string
  frameColour: string
  glow: string
  active: boolean
  /** Integrity below 50 %: the image is dimmed and greyed. Text (the cartel) never fades. */
  faded: boolean
  flicker: boolean
  onHover: () => void
  onSelect: () => void
}

/** A small museum label drawn on a canvas: year and title. Decorative, the HTML links carry the text. */
function cartelTexture(work: GalleryWork): CanvasTexture {
  return textTexture(480, 204, (g) => {
    g.fillStyle = '#f6f1e6'
    g.fillRect(0, 0, 480, 204)
    g.fillStyle = '#b8862f'
    g.fillRect(0, 0, 480, 6)
    g.fillStyle = '#6b5a3a'
    g.font = `600 30px ${monoFont()}`
    g.fillText(String(work.year), 22, 50)
    g.fillStyle = '#1d1a14'
    // Two lines of title at most, at the largest size that fits (an ellipsis if it still doesn't).
    const words = work.title.split(' ')
    let px = 44
    let lines: string[] = []
    for (; px >= 30; px -= 2) {
      g.font = `${px}px ${displayFont()}`
      lines = []
      let line = ''
      for (const w of words) {
        const next = line ? `${line} ${w}` : w
        if (g.measureText(next).width > 436 && line) {
          lines.push(line)
          line = w
        } else line = next
      }
      lines.push(line)
      if (lines.length <= 2 && lines.every((l) => g.measureText(l).width <= 436)) break
    }
    if (lines.length > 2) lines = [lines[0], `${lines.slice(1).join(' ').slice(0, 26)}…`]
    lines.forEach((l, i) => g.fillText(l, 22, 108 + i * (px + 8)))
  })
}

/** Crops a loaded image to the frame's proportions, like CSS object-fit: cover. */
function cover(t: Texture) {
  const img = t.image as { width: number; height: number } | undefined
  if (!img) return
  const imageAspect = img.width / img.height
  const frameAspect = W / H
  if (imageAspect > frameAspect) {
    t.repeat.set(frameAspect / imageAspect, 1)
    t.offset.set((1 - t.repeat.x) / 2, 0)
  } else {
    t.repeat.set(1, imageAspect / frameAspect)
    t.offset.set(0, (1 - t.repeat.y) / 2)
  }
}

/** One framed work: a gilded frame, a mat, the image (or the "en restauration" card), a lamp and a cartel. */
export function GalleryFrame({ work, position, rotationY, colour, frameColour, glow, active, faded, flicker, onHover, onSelect }: Props) {
  const placeholder = useMemo(() => restoringTexture(work.title, colour), [work.title, colour])
  const cartel = useMemo(() => cartelTexture(work), [work])
  const [texture, setTexture] = useState<Texture>(placeholder)
  const image = useRef<MeshBasicMaterial>(null)
  const seed = useMemo(() => [...work.slug].reduce((s, c) => s + c.charCodeAt(0), 0), [work.slug])

  useEffect(() => {
    if (!work.image) return
    let alive = true
    // Same-origin image from /public: no third-party request.
    new TextureLoader().load(
      work.image,
      (t) => {
        if (!alive) return
        t.colorSpace = SRGBColorSpace
        t.anisotropy = 16
        cover(t)
        setTexture(t)
      },
      undefined,
      () => {}, // keep the placeholder
    )
    return () => {
      alive = false
    }
  }, [work.image])

  useEffect(() => () => {
    placeholder.dispose()
    cartel.dispose()
  }, [placeholder, cartel])

  const tint = useMemo(() => new Color(faded ? '#8d8a84' : '#ffffff'), [faded])

  useFrame(({ clock }) => {
    const m = image.current
    if (!m) return
    if (!flicker) {
      m.color.copy(tint)
      return
    }
    const t = clock.elapsedTime
    const k = 0.85 + 0.15 * Math.sin(t * 1.7 + seed) * Math.sin(t * 0.53 + seed * 0.3)
    m.color.copy(tint).multiplyScalar(k)
  })

  const over = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    document.body.style.cursor = 'pointer'
    onHover()
  }
  const out = () => {
    document.body.style.cursor = ''
  }

  const fw = W + 0.5
  const fh = H + 0.5
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* The picture lamp's light on the wall */}
      <mesh position={[0, 0.35, 0.005]}>
        <planeGeometry args={[fw * 1.5, fh * 1.6]} />
        <meshBasicMaterial map={glowTexture()} transparent opacity={active ? 0.9 : 0.55} depthWrite={false} toneMapped={false} />
      </mesh>
      {/* Gilded frame: four bevelled bars */}
      {[
        [0, fh / 2, fw, 0.14],
        [0, -fh / 2, fw, 0.14],
        [-fw / 2, 0, 0.14, fh + 0.14],
        [fw / 2, 0, 0.14, fh + 0.14],
      ].map(([x, y, w, h], k) => (
        <mesh key={k} position={[x, y, 0.06]}>
          <boxGeometry args={[w, h, 0.12]} />
          <meshStandardMaterial color={frameColour} metalness={0.85} roughness={0.28} />
        </mesh>
      ))}
      {/* Mat */}
      <mesh position={[0, 0, 0.02]}>
        <planeGeometry args={[fw, fh]} />
        <meshStandardMaterial color="#f3ede0" roughness={0.9} />
      </mesh>
      {/* The image itself: unlit, so it stays readable in every room */}
      <mesh
        position={[0, 0, 0.04]}
        onPointerOver={over}
        onPointerOut={out}
        onClick={(e) => {
          e.stopPropagation()
          out()
          onSelect()
        }}
      >
        <planeGeometry args={[W, H]} />
        <meshBasicMaterial ref={image} map={texture} toneMapped={false} />
      </mesh>
      {/* Modern touch: a thin glowing line under the active work */}
      <mesh position={[0, -fh / 2 - 0.16, 0.05]}>
        <boxGeometry args={[active ? fw : fw * 0.35, 0.025, 0.02]} />
        <meshBasicMaterial color={glow} toneMapped={false} />
      </mesh>
      {/* Picture lamp: a brass arm and a warm bar */}
      <mesh position={[0, fh / 2 + 0.22, 0.22]}>
        <boxGeometry args={[0.9, 0.07, 0.1]} />
        <meshStandardMaterial color={frameColour} metalness={0.8} roughness={0.3} emissive="#ffd9a0" emissiveIntensity={active ? 0.9 : 0.35} />
      </mesh>
      <mesh position={[0, fh / 2 + 0.12, 0.12]} rotation={[Math.PI / 4, 0, 0]}>
        <boxGeometry args={[0.04, 0.04, 0.24]} />
        <meshStandardMaterial color={frameColour} metalness={0.8} roughness={0.3} />
      </mesh>
      {/* Cartel, to the right of the frame */}
      <mesh position={[fw / 2 + 0.5, -0.35, 0.03]}>
        <planeGeometry args={[0.8, 0.34]} />
        <meshBasicMaterial map={cartel} toneMapped={false} />
      </mesh>
    </group>
  )
}
