'use client'

import './threeConsole'
import { Canvas } from '@react-three/fiber'
import { FirstFrame } from './FirstFrame'
import { useRouter } from 'next/navigation'
import { Component, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { readRoomIntegrity, DOOR_FADED } from '@/lib/museum/integrity'
import { flags } from '@/lib/flags'
import { DoorNav } from './DoorNav'
import type { FirstPerson } from './firstPerson'
import { Scene } from './Scene'
import { CameraRig, doorYaw, FLY_MS, type LobbyDoor } from './types'

/** Any render error inside the canvas falls back to the 2D plan, never a black screen. */
class LobbyBoundary extends Component<{ onFail: () => void; children: ReactNode }, { broken: boolean }> {
  state = { broken: false }
  static getDerivedStateFromError() {
    return { broken: true }
  }
  componentDidCatch() {
    this.props.onFail()
  }
  render() {
    return this.state.broken ? null : this.props.children
  }
}

type Props = {
  doors: LobbyDoor[]
  reduced: boolean
  stable: boolean
  onFail: () => void
  /**
   * 3D visit only: called instead of navigating when a room door is chosen, so the visit can
   * open the room in place. The hidden door always navigates (it leads to the in-lore 404).
   */
  onEnter?: (i: number) => void
  /** Door the camera faces at first (the room the visitor just left). Defaults to the first door. */
  startDoor?: number
  /** Focus that door's link on mount, so keyboard users land where they left. */
  focusOnMount?: boolean
  /** Text of the hint over the canvas. */
  hint?: string
  /** 3D visit only: the first-person controller (mouse look, walking, crosshair). */
  fp?: FirstPerson
  /** True while first-person mode is on: shows the crosshair and what it aims at. */
  playing?: boolean
}

export default function Lobby3D({ doors, reduced, stable, onFail, onEnter, startDoor = 0, focusOnMount, hint, fp, playing }: Props) {
  const router = useRouter()

  // Room doors take walls in order; the hidden door takes the corner.
  const yaws = useMemo(() => {
    let wall = 0
    return doors.map((d) => doorYaw(d, d.kind === 'room' ? wall++ : 0))
  }, [doors])

  const first = Math.min(Math.max(0, startDoor), doors.length - 1)
  const [rig] = useState(() => {
    const r = new CameraRig()
    r.lookAt(yaws[first] ?? 0, true)
    return r
  })
  const [active, setActive] = useState(first)

  // A door is faded when its room's average integrity is below 50 %. The hidden door always is.
  // This component only renders in the browser (ssr: false), so it can read localStorage here.
  const [faded] = useState<boolean[]>(() => {
    if (!flags.fading) return doors.map((d) => d.kind === 'hidden')
    const averages = readRoomIntegrity(Object.fromEntries(doors.map((d) => [d.id, d.slugs])))
    return doors.map((d) => d.kind === 'hidden' || (d.slugs.length > 0 && averages[d.id] < DOOR_FADED))
  })

  const focusDoor = useCallback(
    (i: number) => {
      setActive(i)
      rig.lookAt(yaws[i], reduced)
    },
    [rig, yaws, reduced],
  )

  /** Plays the camera move toward a door, then opens it. Under reduced motion, opens at once. */
  const go = useCallback(
    (i: number) => {
      const door = doors[i]
      const open = onEnter && door.kind === 'room' ? () => onEnter(i) : () => router.push(door.href)
      if (reduced) {
        open()
        return
      }
      focusDoor(i)
      rig.startFly(i, performance.now())
      setTimeout(open, FLY_MS)
    },
    [doors, reduced, router, focusDoor, rig, onEnter],
  )

  // Drag to turn (yaw only). Mouse movement adds a slight drift, off under reduced motion.
  // False from the moment this view starts unmounting (layout cleanup runs before the canvas releases WebGL).
  const alive = useRef(true)
  useLayoutEffect(() => {
    alive.current = true
    return () => {
      alive.current = false
    }
  }, [])

  // First person: the crosshair's door, and what a click does (open it).
  const [aim, setAim] = useState<number | null>(null)
  // The canvas fades in after its first frames: no black box while the GPU compiles the scene.
  // Set on the element directly (no React state), so becoming ready never re-renders the scene.
  const canvasBox = useRef<HTMLDivElement>(null)
  const aimRef = useRef<number | null>(null)
  useEffect(() => {
    if (!fp) return
    return fp.attach(rig, () => {
      if (aimRef.current !== null && !rig.flying) go(aimRef.current)
    })
  }, [fp, rig, go])
  const onAim = useCallback((i: number | null) => {
    aimRef.current = i
    setAim(i)
    if (i !== null) setActive(i)
  }, [])
  const aimed = playing && aim !== null ? doors[aim] : null

  const drag = useRef<{ x: number; moved: boolean } | null>(null)
  const dragged = useRef(false)

  return (
    <div className="lobby3d grid gap-3">
      <div
        className="lobby3d-frame relative"
        onPointerDown={(e) => {
          drag.current = { x: e.clientX, moved: false }
          dragged.current = false
        }}
        onPointerMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect()
          if (!reduced) rig.setDrift(-((e.clientX - rect.left) / rect.width - 0.5) * 0.08)
          const d = drag.current
          if (!d) return
          const dx = e.clientX - d.x
          if (Math.abs(dx) > 4) {
            d.moved = true
            dragged.current = true
          }
          d.x = e.clientX
          rig.turnBy(dx * 0.006, reduced)
        }}
        onPointerUp={() => (drag.current = null)}
        onPointerLeave={() => {
          drag.current = null
          rig.setDrift(0)
        }}
      >
        <LobbyBoundary onFail={onFail}>
          {/* Decoration only: the HTML door links below carry all the content. */}
          <div aria-hidden="true" className="lobby3d-canvas" data-ready="false" ref={canvasBox}>
            <Canvas
              dpr={[1, 2]}
              camera={{ position: [0, 1.7, 0], fov: 70, near: 0.1, far: 60 }}
              onCreated={({ gl, camera }) => {
                camera.rotation.order = 'YXZ'
                // Unmounting releases the context on purpose (leaving the hall for a room, and back):
                // only a loss while this view is still on screen is a real failure.
                gl.domElement.addEventListener('webglcontextlost', () => alive.current && onFail(), { once: true })
              }}
            >
              <Scene
                doors={doors}
                yaws={yaws}
                faded={faded}
                active={active}
                rig={rig}
                motion={!reduced}
                stable={stable}
                onHover={(i) => !fp?.active && setActive(i)}
                onSelect={(i) => {
                  // Ignore clicks while the mouse is captured (the crosshair handles them: fp.act),
                  // after a drag, or during the anomaly hunt (doors are reported through their HTML links).
                  if (fp?.active) return
                  if (!dragged.current && document.documentElement.dataset.hunt !== 'true') go(i)
                }}
                fp={fp}
                onAim={onAim}
                onWalkThrough={(i) => !rig.flying && go(i)}
              />
              <FirstFrame onReady={() => canvasBox.current?.setAttribute('data-ready', 'true')} />
            </Canvas>
          </div>
          <p className="lobby3d-warming" aria-hidden="true">
            Le hall s’allume…
          </p>
        </LobbyBoundary>
        {playing ? (
          <>
            <div className="fp-crosshair" aria-hidden="true" data-on={aimed ? 'true' : 'false'} />
            {aimed && (
              <p className="fp-target" aria-hidden="true" style={{ borderColor: aimed.colour }}>
                <span className="fp-target-key">Clic</span> Entrer · <strong>{aimed.name}</strong>
                {aimed.span ? <span className="fp-target-meta"> · {aimed.span}</span> : null}
              </p>
            )}
            <p className="lobby3d-hint" aria-hidden="true">
              Souris : regarder · ZQSD / WASD ou flèches : marcher · traversez une porte ou cliquez-la · Échap : libérer la souris
            </p>
          </>
        ) : (
          <p className="lobby3d-hint" aria-hidden="true">
            {hint ?? 'Glissez pour tourner · flèches ← → pour changer de porte'}
          </p>
        )}
      </div>
      <DoorNav
        doors={doors}
        active={active}
        onFocusDoor={focusDoor}
        onOpen={go}
        // In the visit, a click always goes through go() (to open the room in place), even with reduced motion.
        reduced={reduced && !onEnter}
        faded={faded}
        focusOnMount={focusOnMount}
      />
    </div>
  )
}
