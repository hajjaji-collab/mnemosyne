'use client'

import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import { CanvasTexture, Color, SRGBColorSpace, TextureLoader, type MeshBasicMaterial, type Texture } from 'three'
import { restoringTexture } from './textures'
import type { GalleryWork } from './types'

const W = 1.7
const H = 1.25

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
  const c = document.createElement('canvas')
  c.width = 512
  c.height = 160
  const g = c.getContext('2d')!
  g.fillStyle = '#f6f1e6'
  g.fillRect(0, 0, 512, 160)
  g.fillStyle = '#6b5a3a'
  g.font = '500 26px "Courier New", monospace'
  g.fillText(String(work.year), 24, 46)
  g.fillStyle = '#1d1a14'
  g.font = '600 34px Georgia, serif'
  const words = work.title.split(' ')
  let line = ''
  let y = 96
  for (const w of words) {
    const next = line ? `${line} ${w}` : w
    if (g.measureText(next).width > 464 && line) {
      g.fillText(line, 24, y)
      line = w
      y += 40
      if (y > 140) break
    } else line = next
  }
  if (y <= 140) g.fillText(line, 24, y)
  const t = new CanvasTexture(c)
  t.colorSpace = SRGBColorSpace
  return t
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
      {/* Gilded frame: four bevelled bars */}
      {[
        [0, fh / 2, fw, 0.14],
        [0, -fh / 2, fw, 0.14],
        [-fw / 2, 0, 0.14, fh + 0.14],
        [fw / 2, 0, 0.14, fh + 0.14],
      ].map(([x, y, w, h], k) => (
        <mesh key={k} position={[x, y, 0.06]}>
          <boxGeometry args={[w, h, 0.12]} />
          <meshStandardMaterial color={frameColour} metalness={0.7} roughness={0.35} />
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
      <mesh position={[fw / 2 + 0.55, -0.35, 0.03]}>
        <planeGeometry args={[0.8, 0.25]} />
        <meshBasicMaterial map={cartel} toneMapped={false} />
      </mesh>
    </group>
  )
}
