'use client'

import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { Color, type MeshStandardMaterial } from 'three'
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
const PANEL = new Color('#0b1230')

/** One door: a coloured frame, a glowing panel and small pips giving the room number. Primitives only. */
export function Door({ door, number, position, yaw, active, faded, flicker, onHover, onSelect }: Props) {
  const hidden = door.kind === 'hidden'
  const w = hidden ? 0.8 : 2
  const h = hidden ? 1.4 : 3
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

  return (
    <group position={position} rotation={[0, yaw, 0]}>
      <mesh
        position={[0, h / 2, 0.12]}
        onPointerOver={over}
        onPointerOut={out}
        onClick={(e) => {
          e.stopPropagation()
          out()
          onSelect()
        }}
      >
        <planeGeometry args={[w, h]} />
        <meshStandardMaterial ref={panel} color={PANEL} emissive={door.colour} emissiveIntensity={glow} />
      </mesh>
      {/* Frame: two posts and a lintel */}
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * (w / 2 + 0.09), (h + 0.18) / 2, 0.14]}>
          <boxGeometry args={[0.18, h + 0.18, 0.16]} />
          <meshStandardMaterial color={frameColour} />
        </mesh>
      ))}
      <mesh position={[0, h + 0.09, 0.14]}>
        <boxGeometry args={[w + 0.36, 0.18, 0.16]} />
        <meshStandardMaterial color={frameColour} />
      </mesh>
      {/* Room number as pips above the door */}
      {!hidden &&
        Array.from({ length: number }, (_, i) => (
          <mesh key={i} position={[(i - (number - 1) / 2) * 0.26, h + 0.45, 0.16]}>
            <sphereGeometry args={[0.08, 12, 8]} />
            <meshStandardMaterial color={frameColour} emissive={door.colour} emissiveIntensity={faded ? 0.2 : 0.6} />
          </mesh>
        ))}
    </group>
  )
}
