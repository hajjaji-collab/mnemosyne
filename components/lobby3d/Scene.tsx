'use client'

import { ContactShadows, Environment, Lightformer } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo } from 'react'
import { Vector3 } from 'three'
import { Door } from './Door'
import { Column } from './rooms/parts'
import { floorTexture } from './textures'
import { APOTHEM, type CameraRig, type LobbyDoor } from './types'

const WALL_H = 5.2
const RADIUS = APOTHEM / Math.cos(Math.PI / 6) // centre to corner
const SIDE = RADIUS // a regular hexagon's side equals its radius
const EYE = new Vector3(0, 1.7, 0)
const NIGHT = '#141312'
const STONE = '#d9d0c0'
const BRASS = '#c8913a'

type Props = {
  doors: LobbyDoor[]
  yaws: number[]
  faded: boolean[]
  active: number
  rig: CameraRig
  motion: boolean
  stable: boolean
  onHover: (i: number) => void
  onSelect: (i: number) => void
}

/** Position on the floor at a distance from the centre, in the direction a camera with this yaw looks. */
function along(yaw: number, distance: number, y: number): [number, number, number] {
  return [-Math.sin(yaw) * distance, y, -Math.cos(yaw) * distance]
}

const ease = (t: number) => 1 - Math.pow(1 - t, 3)

/** The hexagonal hall: floor, six walls, a ceiling ring and doors. */
export function Scene({ doors, yaws, faded, active, rig, motion, stable, onHover, onSelect }: Props) {
  const flyTarget = useMemo(() => new Vector3(), [])

  useFrame(({ camera }, delta) => {
    const { yaw, flyIndex, flyT } = rig.step(delta, motion, performance.now())
    camera.rotation.set(0, yaw, 0)
    // Camera move toward a clicked door.
    if (flyIndex !== null) {
      flyTarget.set(...along(yaws[flyIndex], APOTHEM * 0.6, EYE.y))
      camera.position.lerpVectors(EYE, flyTarget, ease(flyT))
    }
  })

  const activeYaw = yaws[active] ?? 0
  const activeDoor = doors[active]

  const marble = useMemo(() => {
    const t = floorTexture('marble', '#ece6da', '#2b2824')
    t.repeat.set(12, 12) // tiles of about 75 cm
    return t
  }, [])
  useEffect(() => () => marble.dispose(), [marble])

  return (
    <>
      <color attach="background" args={[NIGHT]} />
      <fog attach="fog" args={[NIGHT, 10, 26]} />
      <ambientLight intensity={0.55} />
      <hemisphereLight args={['#fff1d6', '#2b2824', 0.9]} />
      <pointLight position={[0, WALL_H - 0.4, 0]} intensity={40} distance={16} color="#ffe2b8" />
      {activeDoor && (
        <pointLight
          position={along(activeYaw, APOTHEM - 1.6, 2.2)}
          color={activeDoor.colour}
          intensity={faded[active] ? 6 : 14}
          distance={6}
        />
      )}
      {/* Reflections for brass and marble, built on the device: no HDR download */}
      <Environment frames={1} resolution={128} environmentIntensity={0.5}>
        <Lightformer form="ring" intensity={2.5} color="#ffe2b8" position={[0, 8, 0]} rotation-x={Math.PI / 2} scale={4} />
        <Lightformer form="rect" intensity={0.8} color="#ffffff" position={[0, 2, 9]} scale={[10, 3, 1]} />
      </Environment>

      {/* Marble floor with a brass compass rose */}
      <mesh position={[0, -0.05, 0]}>
        <cylinderGeometry args={[RADIUS, RADIUS, 0.1, 6, 1, false, Math.PI / 6]} />
        <meshStandardMaterial map={marble} roughness={0.25} metalness={0.05} />
      </mesh>
      {[3.2, 2.2].map((r) => (
        <mesh key={r} position={[0, 0.006, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[r, r + 0.06, 64]} />
          <meshStandardMaterial color={BRASS} metalness={0.9} roughness={0.25} />
        </mesh>
      ))}
      {Array.from({ length: 8 }, (_, k) => (
        <mesh key={k} position={[0, 0.007, 0]} rotation={[-Math.PI / 2, 0, (k * Math.PI) / 4]}>
          <circleGeometry args={[k % 2 ? 1.6 : 2.8, 3, -0.06, 0.12]} />
          <meshStandardMaterial color={k % 2 ? '#8e2b22' : BRASS} metalness={k % 2 ? 0.1 : 0.9} roughness={0.3} />
        </mesh>
      ))}
      <ContactShadows frames={1} position={[0, 0.012, 0]} scale={RADIUS * 2} resolution={512} far={3} blur={2.5} opacity={0.45} />

      {/* Ceiling: a coffered ring around an oculus that opens on a warm glow */}
      <mesh position={[0, WALL_H + 0.05, 0]}>
        <cylinderGeometry args={[RADIUS, RADIUS, 0.1, 6, 1, false, Math.PI / 6]} />
        <meshStandardMaterial color="#2b2824" />
      </mesh>
      <mesh position={[0, WALL_H - 0.02, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1.6, 48]} />
        <meshBasicMaterial color="#ffe2b8" toneMapped={false} />
      </mesh>
      {[1.7, 3.2, 4.8].map((r, k) => (
        <mesh key={r} position={[0, WALL_H - 0.12, 0]} rotation={[Math.PI / 2, 0, Math.PI / 6]}>
          <torusGeometry args={[r, k === 0 ? 0.1 : 0.06, 8, k === 0 ? 48 : 6]} />
          <meshStandardMaterial color={BRASS} metalness={0.9} roughness={0.25} emissive={BRASS} emissiveIntensity={k === 0 ? 0.4 : 0.1} />
        </mesh>
      ))}

      {/* Six stone walls with a charcoal wainscot, a brass rail and a cornice */}
      {Array.from({ length: 6 }, (_, k) => {
        const yaw = (Math.PI / 3) * k
        return (
          <group key={k} position={along(yaw, APOTHEM + 0.1, 0)} rotation={[0, yaw, 0]}>
            <mesh position={[0, WALL_H / 2, 0]}>
              <boxGeometry args={[SIDE + 0.2, WALL_H, 0.2]} />
              <meshStandardMaterial color={STONE} roughness={0.9} />
            </mesh>
            <mesh position={[0, 0.5, 0.13]}>
              <boxGeometry args={[SIDE + 0.2, 1, 0.06]} />
              <meshStandardMaterial color="#2b2824" roughness={0.7} />
            </mesh>
            <mesh position={[0, 1.02, 0.17]}>
              <boxGeometry args={[SIDE + 0.2, 0.05, 0.05]} />
              <meshStandardMaterial color={BRASS} metalness={0.9} roughness={0.25} />
            </mesh>
            <mesh position={[0, WALL_H - 0.15, 0.18]}>
              <boxGeometry args={[SIDE + 0.2, 0.3, 0.2]} />
              <meshStandardMaterial color="#c9bfae" />
            </mesh>
          </group>
        )
      })}

      {/* A column at each corner of the hexagon, except the one where Salle 7 hides */}
      {Array.from({ length: 6 }, (_, k) => {
        if (k === 1) return null
        const yaw = (Math.PI / 3) * (k + 0.5)
        return <Column key={k} position={along(yaw, RADIUS - 0.55, 0)} colour="#ece6da" height={WALL_H} />
      })}

      {/* Doors */}
      {doors.map((door, i) => {
        const hidden = door.kind === 'hidden'
        return (
          <Door
            key={door.id}
            door={door}
            number={i + 1}
            position={along(yaws[i], hidden ? RADIUS - 0.75 : APOTHEM, 0)}
            yaw={yaws[i]}
            active={i === active}
            faded={faded[i]}
            flicker={faded[i] && motion && !stable}
            onHover={() => onHover(i)}
            onSelect={() => onSelect(i)}
          />
        )
      })}

    </>
  )
}
