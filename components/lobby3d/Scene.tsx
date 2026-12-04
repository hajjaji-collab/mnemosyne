'use client'

import { ContactShadows, Environment, Lightformer } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { Vector3, type Group } from 'three'
import { Door } from './Door'
import { aimAt, type FirstPerson } from './firstPerson'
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
  /** First-person mode (3D visit): walking, crosshair aim, and walking through a door to enter it. */
  fp?: FirstPerson
  /** Called when the crosshair moves to another door (or to nothing: null). */
  onAim?: (i: number | null) => void
  /** Called when the visitor walks through a door (first person). */
  onWalkThrough?: (i: number) => void
}

/** How far from the centre the visitor may walk: the hall's walls are at APOTHEM. */
const WALK_RADIUS = APOTHEM - 0.9
/** Walking this close to a door's centre goes through it. */
const DOOR_REACH = 1.25

/** Position on the floor at a distance from the centre, in the direction a camera with this yaw looks. */
function along(yaw: number, distance: number, y: number): [number, number, number] {
  return [-Math.sin(yaw) * distance, y, -Math.cos(yaw) * distance]
}

const ease = (t: number) => 1 - Math.pow(1 - t, 3)

/** The hexagonal hall: floor, six walls, a ceiling ring and doors. */
export function Scene({ doors, yaws, faded, active, rig, motion, stable, onHover, onSelect, fp, onAim, onWalkThrough }: Props) {
  const flyTarget = useMemo(() => new Vector3(), [])
  const flyFrom = useMemo(() => new Vector3(), [])
  const targets = useRef<Group>(null)
  const aimed = useRef<number | null>(null)
  const entered = useRef(false)

  useFrame(({ camera }, delta) => {
    // First-person walking, kept inside the hall. Walking into a door goes through it.
    if (fp?.active && !rig.flying) {
      const { forward, strafe } = fp.axes()
      fp.turn(rig, delta)
      rig.walk(forward, strafe, delta)
      const r = Math.hypot(rig.x, rig.z)
      if (r > WALK_RADIUS) rig.place((rig.x / r) * WALK_RADIUS, (rig.z / r) * WALK_RADIUS)
      // Only walking forward into a door opens it: backing away from one never does.
      if (!entered.current && forward > 0) {
        const i = doors.findIndex((d, k) => {
          if (d.kind !== 'room') return false
          const [dx, , dz] = along(yaws[k], APOTHEM, 0)
          return Math.hypot(dx - rig.x, dz - rig.z) < DOOR_REACH
        })
        if (i >= 0 && onWalkThrough) {
          entered.current = true
          onWalkThrough(i)
        }
      }
    }

    const { yaw, pitch, x, z, flyIndex, flyT, fromX, fromZ } = rig.step(delta, motion, performance.now())
    camera.rotation.set(pitch, yaw, 0)
    if (flyIndex !== null) {
      // Camera move toward a chosen door, from wherever the visitor stands.
      flyFrom.set(EYE.x + fromX, EYE.y, EYE.z + fromZ)
      flyTarget.set(...along(yaws[flyIndex], APOTHEM * 0.82, EYE.y))
      camera.position.lerpVectors(flyFrom, flyTarget, ease(flyT))
    } else {
      camera.position.set(EYE.x + x, EYE.y, EYE.z + z)
    }

    // The crosshair: which door is in the centre of the view.
    if (fp?.active && onAim) {
      const i = aimAt(camera, targets.current, 16)
      if (i !== aimed.current) {
        aimed.current = i
        onAim(i)
      }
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

      {/* A column at each corner of the hexagon */}
      {Array.from({ length: 6 }, (_, k) => {
        const yaw = (Math.PI / 3) * (k + 0.5)
        return <Column key={k} position={along(yaw, RADIUS - 0.55, 0)} colour="#ece6da" height={WALL_H} />
      })}

      {/* Doors (grouped so the crosshair can aim at them) */}
      <group ref={targets}>
      {doors.map((door, i) => {
        const hidden = door.kind === 'hidden'
        return (
          <group key={door.id} userData={{ target: i }}>
          <Door
            door={door}
            number={i + 1}
            position={along(yaws[i], hidden ? RADIUS - 0.75 : APOTHEM, 0)}
            yaw={yaws[i]}
            active={i === active}
            faded={faded[i]}
            flicker={faded[i] && motion && !stable}
            onHover={() => onHover(i)}
            onSelect={() => onSelect(i)}
            motion={motion}
          />
          </group>
        )
      })}
      </group>

    </>
  )
}
