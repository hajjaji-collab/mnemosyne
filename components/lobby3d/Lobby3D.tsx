'use client'

import { Canvas } from '@react-three/fiber'
import { useRouter } from 'next/navigation'
import { Component, useCallback, useMemo, useRef, useState, type ReactNode } from 'react'
import { readRoomIntegrity, DOOR_FADED } from '@/lib/museum/integrity'
import { flags } from '@/lib/flags'
import { DoorNav } from './DoorNav'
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

type Props = { doors: LobbyDoor[]; reduced: boolean; stable: boolean; onFail: () => void }

export default function Lobby3D({ doors, reduced, stable, onFail }: Props) {
  const router = useRouter()
  const [rig] = useState(() => new CameraRig())
  const [active, setActive] = useState(0)

  // Room doors take walls in order; the hidden door takes the corner.
  const yaws = useMemo(() => {
    let wall = 0
    return doors.map((d) => doorYaw(d, d.kind === 'room' ? wall++ : 0))
  }, [doors])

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
      const href = doors[i].href
      if (reduced) {
        router.push(href)
        return
      }
      focusDoor(i)
      rig.startFly(i, performance.now())
      setTimeout(() => router.push(href), FLY_MS)
    },
    [doors, reduced, router, focusDoor, rig],
  )

  // Drag to turn (yaw only). Mouse movement adds a slight drift, off under reduced motion.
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
          <div aria-hidden="true" className="lobby3d-canvas">
            <Canvas
              dpr={[1, 2]}
              camera={{ position: [0, 1.7, 0], fov: 70, near: 0.1, far: 60 }}
              onCreated={({ gl, camera }) => {
                camera.rotation.order = 'YXZ'
                gl.domElement.addEventListener('webglcontextlost', onFail, { once: true })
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
                onHover={setActive}
                onSelect={(i) => {
                  // While the anomaly hunt is on, doors are reported through their HTML links instead.
                  if (!dragged.current && document.documentElement.dataset.hunt !== 'true') go(i)
                }}
              />
            </Canvas>
          </div>
        </LobbyBoundary>
        <p className="lobby3d-hint" aria-hidden="true">
          Glissez pour tourner · flèches ← → pour changer de porte
        </p>
      </div>
      <DoorNav doors={doors} active={active} onFocusDoor={focusDoor} onOpen={go} reduced={reduced} faded={faded} />
    </div>
  )
}
