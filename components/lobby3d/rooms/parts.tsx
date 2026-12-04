'use client'

import { useFrame } from '@react-three/fiber'
import { useRef, type ReactNode } from 'react'
import type { Group, MeshStandardMaterial } from 'three'
import { GALLERY } from '../types'

// Shared building blocks for the room décors. Primitives only (rule 10: no imported models).
//
// Where décor may go without hiding a frame (frames hang on the left, back and right walls):
// - the four corners, about 0.9 m from both walls
// - the whole front wall (behind the visitor's starting point)
// - the ceiling (above 2.9 m)
// - the middle of the floor, below 1.1 m (the eye is at 1.65 m and looks over it)

export type V3 = [number, number, number]
export const { W, D, H } = GALLERY
export const BACK_LEFT: V3 = [-W / 2 + 0.9, 0, -D / 2 + 0.9]
export const BACK_RIGHT: V3 = [W / 2 - 0.9, 0, -D / 2 + 0.9]
export const FRONT_LEFT: V3 = [-W / 2 + 0.9, 0, D / 2 - 0.9]
export const FRONT_RIGHT: V3 = [W / 2 - 0.9, 0, D / 2 - 0.9]
/** The centre of the room's floor, in front of the visitor. */
export const CENTRE: V3 = [0, 0, -0.8]
/** Something hung on the front wall, facing into the room. */
export const onFront = (x: number, y: number): V3 => [x, y, D / 2 - 0.12]

export type DecorProps = { motion: boolean; colour: string; glow: string; frame: string }

/** Turns its children at a steady speed (still under reduced motion). */
export function Spin({ speed, motion, axis = 'y', children }: { speed: number; motion: boolean; axis?: 'x' | 'y' | 'z'; children: ReactNode }) {
  const g = useRef<Group>(null)
  useFrame((_, delta) => {
    if (motion && g.current) g.current.rotation[axis] += delta * speed
  })
  return <group ref={g}>{children}</group>
}

/** Swings its children gently back and forth, like a pendulum or a hanging sail. */
export function Sway({ amount, speed, motion, axis = 'z', phase = 0, children }: { amount: number; speed: number; motion: boolean; axis?: 'x' | 'y' | 'z'; phase?: number; children: ReactNode }) {
  const g = useRef<Group>(null)
  useFrame(({ clock }) => {
    if (motion && g.current) g.current.rotation[axis] = Math.sin(clock.elapsedTime * speed + phase) * amount
  })
  return <group ref={g}>{children}</group>
}

/** A small light that blinks (server LEDs, a flame). Steady under reduced motion. */
export function Blink({ position, colour, size = 0.04, speed = 3, phase = 0, motion }: { position: V3; colour: string; size?: number; speed?: number; phase?: number; motion: boolean }) {
  const m = useRef<MeshStandardMaterial>(null)
  useFrame(({ clock }) => {
    if (!m.current) return
    m.current.emissiveIntensity = motion ? (Math.sin(clock.elapsedTime * speed + phase) > 0 ? 2 : 0.3) : 1.2
  })
  return (
    <mesh position={position}>
      <boxGeometry args={[size, size, size / 2]} />
      <meshStandardMaterial ref={m} color={colour} emissive={colour} emissiveIntensity={1.2} />
    </mesh>
  )
}

export function Pot({ colour = '#9c5b3b', radius = 0.3, height = 0.5 }: { colour?: string; radius?: number; height?: number }) {
  return (
    <>
      <mesh position={[0, height / 2, 0]}>
        <cylinderGeometry args={[radius, radius * 0.72, height, 20]} />
        <meshStandardMaterial color={colour} roughness={0.85} />
      </mesh>
      <mesh position={[0, height + 0.02, 0]}>
        <torusGeometry args={[radius, 0.035, 8, 24]} />
        <meshStandardMaterial color={colour} roughness={0.85} />
      </mesh>
      <mesh position={[0, height - 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[radius * 0.95, 20]} />
        <meshStandardMaterial color="#3b2a1c" />
      </mesh>
    </>
  )
}

/** A fern: a pot and a crown of leaves. */
export function Fern({ position, scale = 1 }: { position: V3; scale?: number }) {
  return (
    <group position={position} scale={scale}>
      <Pot />
      {Array.from({ length: 9 }, (_, k) => {
        const a = (k / 9) * Math.PI * 2
        return (
          <mesh key={k} position={[Math.cos(a) * 0.2, 0.75, Math.sin(a) * 0.2]} rotation={[Math.cos(a) * 0.7, 0, -Math.sin(a) * 0.7]}>
            <coneGeometry args={[0.12, 0.75, 4]} />
            <meshStandardMaterial color={k % 2 ? '#4e6a3f' : '#6c8a4f'} roughness={0.7} flatShading />
          </mesh>
        )
      })}
    </group>
  )
}

/** A palm: a ringed trunk and drooping fronds. */
export function Palm({ position, height = 2.6 }: { position: V3; height?: number }) {
  return (
    <group position={position}>
      <Pot radius={0.42} height={0.6} colour="#8a5a3c" />
      {Array.from({ length: 6 }, (_, k) => (
        <mesh key={k} position={[0, 0.6 + (k + 0.5) * ((height - 0.6) / 6), 0]}>
          <cylinderGeometry args={[0.09 - k * 0.006, 0.1 - k * 0.006, (height - 0.6) / 6 - 0.02, 10]} />
          <meshStandardMaterial color="#7a6244" roughness={0.9} />
        </mesh>
      ))}
      {Array.from({ length: 8 }, (_, k) => {
        const a = (k / 8) * Math.PI * 2
        return (
          <group key={k} position={[0, height, 0]} rotation={[0, a, 0]}>
            <mesh position={[0.55, -0.12, 0]} rotation={[0, 0, -0.45]}>
              <boxGeometry args={[1.1, 0.02, 0.26]} />
              <meshStandardMaterial color={k % 2 ? '#4e6a3f' : '#5f7d47'} roughness={0.7} />
            </mesh>
          </group>
        )
      })}
    </group>
  )
}

/** An olive tree in a large terracotta jar. */
export function Olive({ position }: { position: V3 }) {
  return (
    <group position={position}>
      <Pot radius={0.45} height={0.7} colour="#a4553a" />
      <mesh position={[0, 1.25, 0]} rotation={[0, 0, 0.12]}>
        <cylinderGeometry args={[0.06, 0.1, 1.2, 8]} />
        <meshStandardMaterial color="#6b5a44" roughness={0.95} />
      </mesh>
      {[
        [0, 2.05, 0, 0.55],
        [0.35, 1.85, 0.2, 0.38],
        [-0.3, 1.9, -0.2, 0.4],
        [0.1, 2.35, -0.15, 0.35],
      ].map(([x, y, z, r], k) => (
        <mesh key={k} position={[x, y, z]}>
          <icosahedronGeometry args={[r, 1]} />
          <meshStandardMaterial color={k % 2 ? '#7b8a5a' : '#8f9c6a'} roughness={0.9} flatShading />
        </mesh>
      ))}
    </group>
  )
}

/** A classical column: base, fluted shaft, capital. */
export function Column({ position, colour, height = H }: { position: V3; colour: string; height?: number }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.12, 0]}>
        <boxGeometry args={[0.72, 0.24, 0.72]} />
        <meshStandardMaterial color={colour} roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.3, 0]}>
        <cylinderGeometry args={[0.32, 0.34, 0.12, 24]} />
        <meshStandardMaterial color={colour} roughness={0.6} />
      </mesh>
      <mesh position={[0, height / 2, 0]}>
        <cylinderGeometry args={[0.25, 0.29, height - 0.7, 16]} />
        <meshStandardMaterial color={colour} roughness={0.55} flatShading />
      </mesh>
      <mesh position={[0, height - 0.3, 0]}>
        <cylinderGeometry args={[0.36, 0.27, 0.16, 24]} />
        <meshStandardMaterial color={colour} roughness={0.6} />
      </mesh>
      <mesh position={[0, height - 0.13, 0]}>
        <boxGeometry args={[0.8, 0.2, 0.8]} />
        <meshStandardMaterial color={colour} roughness={0.6} />
      </mesh>
    </group>
  )
}

/** A bench: a seat on two legs. */
export function Bench({ position, rotationY = 0, seat = '#5a3d22', legs = '#2b2420', length = 1.8 }: { position: V3; rotationY?: number; seat?: string; legs?: string; length?: number }) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 0.45, 0]}>
        <boxGeometry args={[length, 0.08, 0.45]} />
        <meshStandardMaterial color={seat} roughness={0.6} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * (length / 2 - 0.15), 0.21, 0]}>
          <boxGeometry args={[0.08, 0.42, 0.4]} />
          <meshStandardMaterial color={legs} roughness={0.6} metalness={0.3} />
        </mesh>
      ))}
    </group>
  )
}

/** A plinth for an object: a block with a thin top slab. */
export function Pedestal({ position, height = 1, size = 0.6, colour = '#e8e1d4', top }: { position: V3; height?: number; size?: number; colour?: string; top?: string }) {
  return (
    <group position={position}>
      <mesh position={[0, height / 2, 0]}>
        <boxGeometry args={[size, height, size]} />
        <meshStandardMaterial color={colour} roughness={0.7} />
      </mesh>
      <mesh position={[0, height + 0.02, 0]}>
        <boxGeometry args={[size + 0.08, 0.04, size + 0.08]} />
        <meshStandardMaterial color={top ?? colour} roughness={0.5} metalness={top ? 0.7 : 0} />
      </mesh>
    </group>
  )
}

/** A bell jar: glass cylinder and dome. */
export function BellJar({ y, radius = 0.28, height = 0.7 }: { y: number; radius?: number; height?: number }) {
  return (
    <>
      <mesh position={[0, y + height / 2, 0]}>
        <cylinderGeometry args={[radius, radius, height, 24, 1, true]} />
        <meshPhysicalMaterial color="#ffffff" transparent opacity={0.16} roughness={0.05} depthWrite={false} />
      </mesh>
      <mesh position={[0, y + height, 0]}>
        <sphereGeometry args={[radius, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshPhysicalMaterial color="#ffffff" transparent opacity={0.16} roughness={0.05} depthWrite={false} />
      </mesh>
    </>
  )
}
