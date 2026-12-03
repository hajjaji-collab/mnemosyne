'use client'

import { useFrame } from '@react-three/fiber'
import { useMemo } from 'react'
import { Vector3 } from 'three'
import { Door } from './Door'
import { APOTHEM, type CameraRig, type LobbyDoor } from './types'

const WALL_H = 4.2
const RADIUS = APOTHEM / Math.cos(Math.PI / 6) // centre to corner
const SIDE = RADIUS // a regular hexagon's side equals its radius
const EYE = new Vector3(0, 1.7, 0)
const NIGHT = '#10183a'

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

  return (
    <>
      <color attach="background" args={[NIGHT]} />
      <fog attach="fog" args={[NIGHT, 6, 22]} />
      <ambientLight intensity={0.8} />
      <hemisphereLight args={['#ffe9a8', NIGHT, 0.5]} />
      {activeDoor && (
        <pointLight
          position={along(activeYaw, APOTHEM - 1.6, 2.2)}
          color={activeDoor.colour}
          intensity={faded[active] ? 6 : 14}
          distance={6}
        />
      )}

      {/* Floor and ceiling: flat hexagonal prisms */}
      <mesh position={[0, -0.05, 0]}>
        <cylinderGeometry args={[RADIUS, RADIUS, 0.1, 6, 1, false, Math.PI / 6]} />
        <meshStandardMaterial color="#1c2a5c" />
      </mesh>
      <mesh position={[0, WALL_H + 0.05, 0]}>
        <cylinderGeometry args={[RADIUS, RADIUS, 0.1, 6, 1, false, Math.PI / 6]} />
        <meshStandardMaterial color="#0d1433" />
      </mesh>
      {/* Ceiling ring */}
      <mesh position={[0, WALL_H - 0.3, 0]} rotation={[Math.PI / 2, 0, Math.PI / 6]}>
        <torusGeometry args={[RADIUS * 0.55, 0.06, 6, 6]} />
        <meshStandardMaterial color="#ffd23f" emissive="#ffd23f" emissiveIntensity={0.5} />
      </mesh>

      {/* Six walls */}
      {Array.from({ length: 6 }, (_, k) => {
        const yaw = (Math.PI / 3) * k
        return (
          <mesh key={k} position={along(yaw, APOTHEM + 0.1, WALL_H / 2)} rotation={[0, yaw, 0]}>
            <boxGeometry args={[SIDE + 0.2, WALL_H, 0.2]} />
            <meshStandardMaterial color="#2e3f80" />
          </mesh>
        )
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
