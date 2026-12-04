'use client'

import './threeConsole'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo } from 'react'
import { displayFont, monoFont, textTexture } from './canvasText'
import { floorTexture } from './textures'

// The hallway between pages: a corridor of brass arches the visitor walks down while turning a full
// 360°, toward a door lettered with the page they are going to. Primitives and canvas textures only.
// Loaded only by HallwayHost, on a capable computer, after the page is idle.

export type Trip = {
  /** Changes for each new walk, so the scene restarts. */
  id: number
  /** Where the visitor is going: "Salle III · Espace", "La frise"… */
  label: string
  detail: string
  /** The destination's colour: its room's colour, or brass for the hall and the wings. */
  colour: string
  /** performance.now() when the walk started. */
  start: number
}

/** Length of one walk, turn included. */
export const WALK_MS = 1300

const L = 26 // corridor length (m)
const W = 4.2 // width
const H = 4.4 // height
const ARCH_EVERY = 3.2
const EYE = 1.65
const BRASS = '#c8913a'
const STONE = '#d6cdbd'
const DADO = '#2b2824'
const PANELS = ['#4e6a3f', '#3a6380', '#2b4a8b', '#5e2d50', '#8e2b22', '#86601f']

/** Shown while no walk is playing: lets the hidden canvas build and compile everything in advance. */
const IDLE: Trip = { id: 0, label: '', detail: '', colour: BRASS, start: 0 }

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

function Corridor() {
  const marble = useMemo(() => {
    const t = floorTexture('marble', '#ece6da', '#2b2824')
    t.repeat.set(W / 1.4, L / 1.4)
    return t
  }, [])
  useEffect(() => () => marble.dispose(), [marble])
  const arches = Math.floor(L / ARCH_EVERY)
  const sign = useMemo(
    () =>
      textTexture(512, 128, (g) => {
        g.textAlign = 'center'
        g.fillStyle = '#f0c06a'
        g.font = `64px ${displayFont()}`
        g.fillText('MNÉMOSYNE', 256, 78)
        g.font = `500 22px ${monoFont()}`
        g.fillText('MUSÉE DES SOUVENIRS DU FUTUR', 256, 114)
      }),
    [],
  )
  useEffect(() => () => sign.dispose(), [sign])

  return (
    <>
      {/* Floor and ceiling */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -L / 2 + 2]}>
        <planeGeometry args={[W, L + 4]} />
        <meshStandardMaterial map={marble} roughness={0.3} metalness={0.05} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, H, -L / 2 + 2]}>
        <planeGeometry args={[W, L + 4]} />
        <meshStandardMaterial color="#1c1b19" />
      </mesh>
      {/* Walls, with a charcoal wainscot and a brass rail */}
      {[-1, 1].map((s) => (
        <group key={s} position={[(s * W) / 2, 0, -L / 2 + 2]} rotation={[0, -s * (Math.PI / 2), 0]}>
          <mesh position={[0, H / 2, 0]}>
            <planeGeometry args={[L + 4, H]} />
            <meshStandardMaterial color={STONE} roughness={0.95} />
          </mesh>
          <mesh position={[0, 0.45, 0.03]}>
            <boxGeometry args={[L + 4, 0.9, 0.06]} />
            <meshStandardMaterial color={DADO} />
          </mesh>
          <mesh position={[0, 0.92, 0.07]}>
            <boxGeometry args={[L + 4, 0.05, 0.05]} />
            <meshStandardMaterial color={BRASS} metalness={0.85} roughness={0.3} />
          </mesh>
        </group>
      ))}
      {/* The wall behind the start, with the museum's name: seen during the turn */}
      <mesh position={[0, H / 2, 2]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[W, H]} />
        <meshStandardMaterial color={STONE} roughness={0.95} />
      </mesh>
      <mesh position={[0, 2.3, 1.97]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[2.6, 0.65]} />
        <meshBasicMaterial map={sign} transparent toneMapped={false} />
      </mesh>
      {/* An enfilade of brass arches, with framed panels in the rooms' colours between them */}
      {Array.from({ length: arches }, (_, i) => {
        const z = -i * ARCH_EVERY
        return (
          <group key={i} position={[0, 0, z]}>
            {[-1, 1].map((s) => (
              <mesh key={s} position={[s * (W / 2 - 0.12), H / 2 - 0.4, 0]}>
                <boxGeometry args={[0.22, H - 0.8, 0.3]} />
                <meshStandardMaterial color="#e6dfd2" roughness={0.8} />
              </mesh>
            ))}
            <mesh position={[0, H - 0.8, 0]}>
              <torusGeometry args={[W / 2 - 0.12, 0.08, 8, 32, Math.PI]} />
              <meshStandardMaterial color={BRASS} metalness={0.9} roughness={0.25} />
            </mesh>
            {[-1, 1].map((s) => (
              <group key={`p${s}`} position={[s * (W / 2 - 0.04), 1.75, -ARCH_EVERY / 2]} rotation={[0, -s * (Math.PI / 2), 0]}>
                <mesh>
                  <boxGeometry args={[1.3, 0.9, 0.05]} />
                  <meshStandardMaterial color={BRASS} metalness={0.8} roughness={0.3} />
                </mesh>
                <mesh position={[0, 0, 0.03]}>
                  <planeGeometry args={[1.12, 0.72]} />
                  <meshStandardMaterial color={PANELS[(i * 2 + (s > 0 ? 1 : 0)) % PANELS.length]} roughness={0.7} />
                </mesh>
              </group>
            ))}
            <pointLight position={[0, H - 0.5, -ARCH_EVERY / 2]} intensity={i % 2 ? 0 : 6} distance={7} color="#ffe2b8" />
          </group>
        )
      })}
    </>
  )
}

/** The door at the end, glowing in the destination's colour, with its name lettered above. */
function Destination({ trip }: { trip: Trip }) {
  const label = useMemo(
    () =>
      textTexture(1024, 256, (g) => {
        g.textAlign = 'center'
        g.fillStyle = '#f0c06a'
        g.font = `500 34px ${monoFont()}`
        g.fillText('VERS', 512, 48)
        g.font = `104px ${displayFont()}`
        g.fillText(trip.label.toUpperCase(), 512, 158, 1000)
        g.font = `500 32px ${monoFont()}`
        g.fillText(trip.detail.toUpperCase(), 512, 224, 1000)
      }),
    [trip.label, trip.detail],
  )
  useEffect(() => () => label.dispose(), [label])
  const z = -L + 0.4
  return (
    <group position={[0, 0, z]}>
      <mesh position={[0, H / 2, -0.05]}>
        <planeGeometry args={[W, H]} />
        <meshStandardMaterial color={STONE} roughness={0.95} />
      </mesh>
      <mesh position={[0, 1.15, 0]}>
        <planeGeometry args={[1.6, 2.3]} />
        <meshStandardMaterial color="#141312" emissive={trip.colour} emissiveIntensity={1.4} />
      </mesh>
      <mesh position={[0, 2.3, 0]}>
        <circleGeometry args={[0.8, 32, 0, Math.PI]} />
        <meshStandardMaterial color="#141312" emissive={trip.colour} emissiveIntensity={1.4} />
      </mesh>
      <mesh position={[0, 2.3, 0.05]}>
        <torusGeometry args={[0.88, 0.07, 8, 32, Math.PI]} />
        <meshStandardMaterial color={BRASS} metalness={0.9} roughness={0.25} />
      </mesh>
      <mesh position={[0, 3.72, 0.02]}>
        <planeGeometry args={[3.6, 0.9]} />
        <meshBasicMaterial map={label} transparent toneMapped={false} />
      </mesh>
      <pointLight position={[0, 1.6, 1.2]} intensity={10} distance={6} color={trip.colour} />
    </group>
  )
}

/** Walks the camera down the corridor while turning a full circle, ending in front of the door. */
function Walk({ trip }: { trip: Trip }) {
  useFrame(({ camera }) => {
    const t = Math.min(1, Math.max(0, (performance.now() - trip.start) / WALK_MS))
    const e = easeInOut(t)
    camera.position.set(0, EYE, 1 - e * (L - 4.6))
    camera.rotation.set(0, e * Math.PI * 2, 0)
  })
  return null
}

/** Between walks: put the camera back at the start and draw one frame, so the next walk opens on it at once. */
function Rest() {
  const camera = useThree((s) => s.camera)
  const invalidate = useThree((s) => s.invalidate)
  useEffect(() => {
    camera.position.set(0, EYE, 1)
    camera.rotation.set(0, 0, 0)
    invalidate()
  }, [camera, invalidate])
  return null
}

export default function Hallway({ trip, onFail }: { trip: Trip | null; onFail: () => void }) {
  return (
    <Canvas
      // One persistent canvas: it renders every frame during a walk, and only on demand otherwise
      // (once at load and after each walk), so the first frame of a walk is already built and compiled.
      frameloop={trip ? 'always' : 'demand'}
      dpr={[1, 1.5]}
      camera={{ position: [0, EYE, 1], fov: 70, near: 0.1, far: 40 }}
      onCreated={({ gl, camera }) => {
        camera.rotation.order = 'YXZ'
        gl.domElement.addEventListener('webglcontextlost', onFail, { once: true })
      }}
    >
      <color attach="background" args={['#141312']} />
      <fog attach="fog" args={['#141312', 8, 30]} />
      <ambientLight intensity={0.7} />
      <hemisphereLight args={['#fff1d6', '#2b2824', 0.8]} />
      <Corridor />
      <Destination trip={trip ?? IDLE} />
      {trip ? <Walk key={trip.id} trip={trip} /> : <Rest />}
    </Canvas>
  )
}
