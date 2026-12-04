'use client'

import { ContactShadows, Environment, Lightformer } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { Vector3, type Group } from 'three'
import { displayFont, monoFont, textTexture } from './canvasText'
import { aimAt, type FirstPerson } from './firstPerson'
import { GalleryFrame } from './GalleryFrame'
import { roomTheme, type Decor, type RoomTheme } from './roomThemes'
import { Agora } from './rooms/Agora'
import { Machines } from './rooms/Machines'
import { Merveilles } from './rooms/Merveilles'
import { Observatoire } from './rooms/Observatoire'
import type { DecorProps } from './rooms/parts'
import { Serre } from './rooms/Serre'
import { Inscriptions } from './rooms/Inscriptions'
import { Stanchions } from './rooms/Stanchions'
import { Vents } from './rooms/Vents'
import { damaskTexture, floorTexture } from './textures'
import { framePlacement, GALLERY, GALLERY_EYE, type CameraRig, type GalleryRoom, type GalleryWork } from './types'

type Props = {
  room: GalleryRoom
  works: GalleryWork[]
  faded: boolean[]
  active: number
  rig: CameraRig
  motion: boolean
  stable: boolean
  onHover: (i: number) => void
  onSelect: (i: number) => void
  /** 3D visit only: clicking the entrance doorway (behind the visitor) goes back to the hall. */
  onExit?: () => void
  /** First-person mode (3D visit): walking, crosshair aim, walking out through the exit. */
  fp?: FirstPerson
  /** Called when the visitor walks out through the entrance (first person). */
  onWalkOut?: () => void
  /** Called when the crosshair moves to another work (its index), the exit (EXIT_TARGET) or nothing (null). */
  onAim?: (i: number | null) => void
}

/** The crosshair's number for the exit doorway. */
export const EXIT_TARGET = -1
/** Where the visitor may walk: behind the velvet ropes (1.1 m from the hung walls), up to the entrance. */
const BOUNDS = { minX: -GALLERY.W / 2 + 1.35, maxX: GALLERY.W / 2 - 1.35, minZ: -GALLERY.D / 2 + 1.35, maxZ: GALLERY.D / 2 - 0.75 }

const { W, D, H } = GALLERY
const EYE = new Vector3(...GALLERY_EYE)
const ease = (t: number) => 1 - Math.pow(1 - t, 3)

/** Each room's own furniture and atmosphere: one component per vibe, in rooms/. */
const DECORS: Record<Decor, (p: DecorProps) => React.JSX.Element> = {
  serre: Serre,
  vents: Vents,
  observatoire: Observatoire,
  machines: Machines,
  agora: Agora,
  merveilles: Merveilles,
}

function RoomDecor({ decor, ...props }: DecorProps & { decor: Decor }) {
  const Component = DECORS[decor]
  return <Component {...props} />
}

/**
 * Reflections for brass, gilt and glass, built from a few soft light panels:
 * rendered once on the device, no HDR file to download.
 */
function Atmosphere({ warm }: { warm: string }) {
  return (
    <Environment frames={1} resolution={128} environmentIntensity={0.55}>
      <Lightformer form="rect" intensity={2.2} color={warm} position={[0, 5, 0]} rotation-x={Math.PI / 2} scale={[10, 6, 1]} />
      <Lightformer form="rect" intensity={1} color="#ffffff" position={[-8, 2, 0]} rotation-y={Math.PI / 2} scale={[8, 3, 1]} />
      <Lightformer form="rect" intensity={1} color="#ffffff" position={[8, 2, 0]} rotation-y={-Math.PI / 2} scale={[8, 3, 1]} />
      <Lightformer form="ring" intensity={1.5} color={warm} position={[0, 2, -6]} scale={3} />
    </Environment>
  )
}

/** The room's name lettered in gold on the back wall, above the frames: "SALLE III · 2015 – 2051", then "L'OBSERVATOIRE". */
function RoomTitle({ room, colour }: { room: GalleryRoom; colour: string }) {
  const texture = useMemo(
    () =>
      textTexture(1024, 200, (g) => {
        g.textAlign = 'center'
        g.fillStyle = colour
        g.font = `500 30px ${monoFont()}`
        g.fillText(room.span ? `SALLE ${room.numeral}  ·  ${room.span}` : `SALLE ${room.numeral}`, 512, 44)
        g.font = `92px ${displayFont()}`
        g.fillText(room.vibe.toUpperCase(), 512, 150)
        g.fillRect(352, 178, 320, 3)
      }),
    [room.numeral, room.vibe, room.span, colour],
  )
  useEffect(() => () => texture.dispose(), [texture])
  return (
    <mesh position={[0, 3.55, -D / 2 + 0.04]}>
      <planeGeometry args={[4.6, 0.9]} />
      <meshBasicMaterial map={texture} transparent depthWrite={false} toneMapped={false} />
    </mesh>
  )
}

/** "SORTIE · RETOUR AU HALL" lit on the doorway itself, at eye level, so it reads as soon as the visitor turns around. */
function ExitSign({ colour }: { colour: string }) {
  const texture = useMemo(
    () =>
      textTexture(512, 128, (g) => {
        g.fillStyle = 'rgba(13, 12, 11, 0.85)'
        g.fillRect(0, 0, 512, 128)
        g.strokeStyle = colour
        g.lineWidth = 6
        g.strokeRect(6, 6, 500, 116)
        g.textAlign = 'center'
        g.fillStyle = colour
        g.font = `64px ${displayFont()}`
        g.fillText('SORTIE', 256, 66)
        g.font = `500 26px ${monoFont()}`
        g.fillText('RETOUR AU HALL', 256, 106)
      }),
    [colour],
  )
  useEffect(() => () => texture.dispose(), [texture])
  return (
    <mesh position={[0, 1.7, 0.05]}>
      <planeGeometry args={[1.4, 0.35]} />
      <meshBasicMaterial map={texture} transparent toneMapped={false} />
    </mesh>
  )
}

/** The room itself: floor, ceiling, walls with a wainscot, a brass rail, a cornice and the entrance door. */
function Shell({ t, onExit }: { t: RoomTheme; onExit?: () => void }) {
  const floor = useMemo(() => floorTexture(t.floor, t.floorA, t.floorB), [t])
  const paper = useMemo(() => (t.wallpaper === 'damask' ? damaskTexture(t.wall, t.dado) : null), [t])
  useEffect(
    () => () => {
      floor.dispose()
      paper?.dispose()
    },
    [floor, paper],
  )
  const walls: { pos: [number, number, number]; rot: number; len: number }[] = [
    { pos: [0, H / 2, -D / 2], rot: 0, len: W },
    { pos: [0, H / 2, D / 2], rot: Math.PI, len: W },
    { pos: [-W / 2, H / 2, 0], rot: Math.PI / 2, len: D },
    { pos: [W / 2, H / 2, 0], rot: -Math.PI / 2, len: D },
  ]
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[W, D]} />
        <meshStandardMaterial map={floor} roughness={0.55} metalness={0.05} />
      </mesh>
      {!t.openCeiling && (
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, H, 0]}>
          <planeGeometry args={[W, D]} />
          <meshStandardMaterial color={t.ceiling} />
        </mesh>
      )}
      {walls.map((w, k) => (
        <group key={k} position={w.pos} rotation={[0, w.rot, 0]}>
          <mesh>
            <planeGeometry args={[w.len, H]} />
            {paper ? <meshStandardMaterial map={paper} roughness={0.9} /> : <meshStandardMaterial color={t.wall} roughness={0.95} />}
          </mesh>
          <mesh position={[0, -H / 2 + 0.45, 0.03]}>
            <boxGeometry args={[w.len, 0.9, 0.06]} />
            <meshStandardMaterial color={t.dado} roughness={0.7} />
          </mesh>
          <mesh position={[0, -H / 2 + 0.92, 0.07]}>
            <boxGeometry args={[w.len, 0.05, 0.05]} />
            <meshStandardMaterial color={t.frame} metalness={0.8} roughness={0.3} />
          </mesh>
          <mesh position={[0, H / 2 - 0.12, 0.08]}>
            <boxGeometry args={[w.len, 0.24, 0.16]} />
            <meshStandardMaterial color={t.dado} />
          </mesh>
          <mesh position={[0, H / 2 - 0.27, 0.12]}>
            <boxGeometry args={[w.len, 0.02, 0.02]} />
            <meshBasicMaterial color={t.glow} toneMapped={false} />
          </mesh>
        </group>
      ))}
      {/* The entrance: an arched doorway in the front wall, framed in brass. In the visit, it is the way out. */}
      <group position={[0, 0, D / 2 - 0.11]} rotation={[0, Math.PI, 0]}>
        <group
          onClick={
            onExit
              ? (e) => {
                  e.stopPropagation()
                  document.body.style.cursor = ''
                  onExit()
                }
              : undefined
          }
          onPointerOver={onExit ? () => (document.body.style.cursor = 'pointer') : undefined}
          onPointerOut={onExit ? () => (document.body.style.cursor = '') : undefined}
        >
          <mesh position={[0, 1.2, 0]}>
            <planeGeometry args={[1.6, 2.4]} />
            <meshBasicMaterial color={onExit ? '#2a2318' : '#0d0c0b'} />
          </mesh>
          <mesh position={[0, 2.4, 0]}>
            <circleGeometry args={[0.8, 32, 0, Math.PI]} />
            <meshBasicMaterial color={onExit ? '#2a2318' : '#0d0c0b'} />
          </mesh>
        </group>
        {onExit && <ExitSign colour={t.frame} />}
        <mesh position={[0, 2.4, 0.03]}>
          <torusGeometry args={[0.86, 0.06, 8, 32, Math.PI]} />
          <meshStandardMaterial color={t.frame} metalness={0.8} roughness={0.3} />
        </mesh>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.86, 1.2, 0.03]}>
            <boxGeometry args={[0.12, 2.4, 0.08]} />
            <meshStandardMaterial color={t.frame} metalness={0.8} roughness={0.3} />
          </mesh>
        ))}
      </group>
    </>
  )
}

/** One room as a gallery: frames along three walls, the room's décor in the middle. */
export function RoomScene({ room, works, faded, active, rig, motion, stable, onHover, onSelect, onExit, fp, onAim, onWalkOut }: Props) {
  const t = roomTheme(room.id)
  const placements = useMemo(() => works.map((_, i) => framePlacement(i, works.length)), [works])
  const flyTarget = useMemo(() => new Vector3(), [])
  const flyFrom = useMemo(() => new Vector3(), [])
  const targets = useRef<Group>(null)
  const aimed = useRef<number | null>(null)
  const left = useRef(false)

  useFrame(({ camera }, delta) => {
    // First-person walking, kept inside the room. Walking back through the entrance leaves the room.
    if (fp?.active && !rig.flying) {
      const { forward, strafe } = fp.axes()
      fp.turn(rig, delta)
      rig.walk(forward, strafe, delta)
      const wx = Math.min(BOUNDS.maxX, Math.max(BOUNDS.minX, EYE.x + rig.x))
      const wz = Math.min(BOUNDS.maxZ, Math.max(BOUNDS.minZ, EYE.z + rig.z))
      rig.place(wx - EYE.x, wz - EYE.z)
      if (onExit && !left.current && wz > BOUNDS.maxZ - 0.05 && Math.abs(wx) < 0.9 && (forward !== 0 || strafe !== 0)) {
        left.current = true
        onWalkOut?.()
      }
    }

    const { yaw, pitch, x, z, flyIndex, flyT, fromX, fromZ } = rig.step(delta, motion, performance.now())
    camera.rotation.set(pitch, yaw, 0)
    if (flyIndex !== null) {
      // Walk up to 2.2 m in front of the chosen frame, from wherever the visitor stands.
      flyFrom.set(EYE.x + fromX, EYE.y, EYE.z + fromZ)
      const p = placements[flyIndex].position
      const dir = new Vector3(p[0], EYE.y, p[2]).sub(flyFrom)
      const len = Math.max(0, dir.length() - 2.2)
      flyTarget.copy(flyFrom).add(dir.normalize().multiplyScalar(len))
      camera.position.lerpVectors(flyFrom, flyTarget, ease(flyT))
    } else {
      camera.position.set(EYE.x + x, EYE.y, EYE.z + z)
    }

    if (fp?.active && onAim) {
      const i = aimAt(camera, targets.current, 12)
      if (i !== aimed.current) {
        aimed.current = i
        onAim(i)
      }
    }
  })

  return (
    <>
      <color attach="background" args={[t.sky]} />
      <fog attach="fog" args={[t.sky, 9, 24]} />
      <ambientLight intensity={t.ambient * 0.6} />
      <hemisphereLight args={['#fff3dc', t.dado, t.ambient * 0.7]} />
      <pointLight position={[0, H - 0.6, 0]} intensity={t.ambient * 10} distance={14} color="#fff1d6" />
      <Atmosphere warm="#ffe2b8" />
      <Shell t={t} onExit={onExit} />
      <RoomTitle room={room} colour={t.frame} />
      {/* Soft shadows under the furniture, baked once */}
      <ContactShadows frames={1} position={[0, 0.012, 0]} scale={[W, D]} resolution={512} far={3.2} blur={2.6} opacity={0.5} color="#1a120a" />
      <RoomDecor decor={t.decor} motion={motion} colour={room.colour} glow={t.glow} frame={t.frame} />
      <Stanchions colour={room.colour} />
      {room.quote && <Inscriptions quote={room.quote} wall={t.wall} ink={t.dado} gold={t.frame} />}
      <group ref={targets}>
      {/* An invisible target over the entrance, so the crosshair can aim at the way out */}
      {onExit && (
        <mesh visible={false} position={[0, 1.4, D / 2 - 0.2]} rotation={[0, Math.PI, 0]} userData={{ target: EXIT_TARGET }}>
          <planeGeometry args={[1.8, 2.8]} />
          <meshBasicMaterial />
        </mesh>
      )}
      {works.map((w, i) => (
        <group key={w.slug} userData={{ target: i }}>
        <GalleryFrame
          work={w}
          position={placements[i].position}
          rotationY={placements[i].rotationY}
          colour={room.colour}
          frameColour={t.frame}
          glow={t.glow}
          active={i === active}
          faded={faded[i]}
          flicker={faded[i] && motion && !stable}
          onHover={() => onHover(i)}
          onSelect={() => onSelect(i)}
        />
        </group>
      ))}
      </group>
    </>
  )
}
