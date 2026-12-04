'use client'

import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { Color, type MeshStandardMaterial } from 'three'
import { displayFont, monoFont, textTexture } from './canvasText'
import type { LobbyDoor } from './types'

type Props = {
  door: LobbyDoor
  number: number
  position: [number, number, number]
  yaw: number
  active: boolean
  faded: boolean
  /** Flicker allowed: motion on and "Mémoire stable" off. */
  flicker: boolean
  onHover: () => void
  onSelect: () => void
}

const GREY = new Color('#6b6f80')
const PANEL = new Color('#141312')
const BRASS = '#c8913a'
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII']

/** One door: a coloured frame, a glowing panel and small pips giving the room number. Primitives only. */
export function Door({ door, number, position, yaw, active, faded, flicker, onHover, onSelect }: Props) {
  const hidden = door.kind === 'hidden'
  const w = hidden ? 0.8 : 2
  const h = hidden ? 1.2 : 2.3
  const panel = useRef<MeshStandardMaterial>(null)
  const seed = useMemo(() => [...door.id].reduce((s, c) => s + c.charCodeAt(0), 0), [door.id])

  // Faded doors are desaturated and dimmed.
  const frameColour = useMemo(() => {
    const c = new Color(door.colour)
    return faded ? c.lerp(GREY, 0.6) : c
  }, [door.colour, faded])
  const glow = (active ? 1.4 : 0.45) * (faded ? 0.45 : 1)

  useFrame(({ clock }) => {
    const m = panel.current
    if (!m) return
    if (!flicker) {
      m.emissiveIntensity = glow
      return
    }
    const t = clock.elapsedTime
    // Slow, slight flicker; the hidden door also drops out briefly now and then.
    let k = 0.82 + 0.18 * Math.sin(t * 2.1 + seed) * Math.sin(t * 0.63 + seed * 0.5)
    if (hidden && Math.sin(t * 0.9 + seed) > 0.97) k *= 0.2
    m.emissiveIntensity = glow * k
  })

  const over = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    document.body.style.cursor = 'pointer'
    onHover()
  }
  const out = () => {
    document.body.style.cursor = ''
  }

  // The room's numeral, name and years lettered in gold above the door.
  const label = useMemo(
    () =>
      textTexture(512, 200, (g) => {
        g.textAlign = 'center'
        g.fillStyle = faded ? '#b3a27e' : '#f0c06a'
        g.font = `500 30px ${monoFont()}`
        g.fillText(hidden ? 'SALLE 7' : `SALLE ${ROMAN[number - 1] ?? number}`, 256, 38)
        g.font = `72px ${displayFont()}`
        g.fillText(hidden ? '' : door.name.toUpperCase(), 256, 110, 490)
        if (!hidden && door.span) {
          g.font = `500 34px ${monoFont()}`
          g.fillText(door.span, 256, 172)
        }
      }),
    [door.name, door.span, number, hidden, faded],
  )
  useEffect(() => () => label.dispose(), [label])

  const arch = w / 2
  return (
    <group position={position} rotation={[0, yaw, 0]}>
      {/* The glowing doorway: a rectangle topped by a half-disc */}
      <group
        onPointerOver={over}
        onPointerOut={out}
        onClick={(e) => {
          e.stopPropagation()
          out()
          onSelect()
        }}
      >
        <mesh position={[0, h / 2, 0.12]}>
          <planeGeometry args={[w, h]} />
          <meshStandardMaterial ref={panel} color={PANEL} emissive={door.colour} emissiveIntensity={glow} />
        </mesh>
        <mesh position={[0, h, 0.12]}>
          <circleGeometry args={[arch, 32, 0, Math.PI]} />
          <meshStandardMaterial color={PANEL} emissive={door.colour} emissiveIntensity={glow} />
        </mesh>
      </group>
      {/* Brass frame: two pilasters and an arch, in the room's colour when it is clear */}
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * (arch + 0.09), h / 2, 0.16]}>
          <boxGeometry args={[0.18, h, 0.2]} />
          <meshStandardMaterial color={frameColour} metalness={0.6} roughness={0.35} />
        </mesh>
      ))}
      <mesh position={[0, h, 0.16]}>
        <torusGeometry args={[arch + 0.09, 0.09, 8, 32, Math.PI]} />
        <meshStandardMaterial color={BRASS} metalness={0.9} roughness={0.25} />
      </mesh>
      {/* Keystone */}
      <mesh position={[0, h + arch + 0.1, 0.2]}>
        <boxGeometry args={[0.22, 0.3, 0.12]} />
        <meshStandardMaterial color={BRASS} metalness={0.9} roughness={0.25} />
      </mesh>
      {/* Lettering above the door */}
      {!hidden && (
        <mesh position={[0, h + arch + 0.95, 0.13]}>
          <planeGeometry args={[3.8, 1.48]} />
          <meshBasicMaterial map={label} transparent depthWrite={false} toneMapped={false} />
        </mesh>
      )}
    </group>
  )
}
