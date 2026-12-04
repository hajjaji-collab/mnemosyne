'use client'

import { Canvas } from '@react-three/fiber'
import { useRouter } from 'next/navigation'
import { Component, useCallback, useMemo, useRef, useState, type ReactNode } from 'react'
import { DOOR_FADED, readRoomIntegrity } from '@/lib/museum/integrity'
import { flags } from '@/lib/flags'
import { FrameNav } from './FrameNav'
import { RoomScene } from './RoomScene'
import { CameraRig, FLY_MS, framePlacement, GALLERY_EYE, yawTo, type GalleryRoom, type GalleryWork } from './types'

/** Any render error inside the canvas hides the gallery: the 2D grid below always stays. */
class GalleryBoundary extends Component<{ onFail: () => void; children: ReactNode }, { broken: boolean }> {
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

type Props = { room: GalleryRoom; works: GalleryWork[]; reduced: boolean; stable: boolean; onFail: () => void }

export default function Room3D({ room, works, reduced, stable, onFail }: Props) {
  const router = useRouter()
  const yaws = useMemo(() => works.map((_, i) => yawTo(framePlacement(i, works.length).position)), [works])
  const [active, setActive] = useState(0)
  // The camera starts facing the first work.
  const [rig] = useState(() => {
    const r = new CameraRig()
    r.lookAt(yaws[0] ?? 0, true)
    return r
  })

  // A work is faded when its own integrity is below 50 %. Browser only (ssr: false), so localStorage is fine.
  const [faded] = useState<boolean[]>(() => {
    if (!flags.fading || stable) return works.map(() => false)
    const values = readRoomIntegrity(Object.fromEntries(works.map((w) => [w.slug, [w.slug]])))
    return works.map((w) => values[w.slug] < DOOR_FADED)
  })

  const focusWork = useCallback(
    (i: number) => {
      setActive(i)
      rig.lookAt(yaws[i], reduced)
    },
    [rig, yaws, reduced],
  )

  const go = useCallback(
    (i: number) => {
      const href = works[i].href
      if (reduced) {
        router.push(href)
        return
      }
      focusWork(i)
      rig.startFly(i, performance.now())
      setTimeout(() => router.push(href), FLY_MS)
    },
    [works, reduced, router, focusWork, rig],
  )

  const drag = useRef<{ x: number } | null>(null)
  const dragged = useRef(false)

  return (
    <div className="lobby3d grid gap-3">
      <div
        className="lobby3d-frame relative"
        onPointerDown={(e) => {
          drag.current = { x: e.clientX }
          dragged.current = false
        }}
        onPointerMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect()
          if (!reduced) rig.setDrift(-((e.clientX - rect.left) / rect.width - 0.5) * 0.08)
          const d = drag.current
          if (!d) return
          const dx = e.clientX - d.x
          if (Math.abs(dx) > 4) dragged.current = true
          d.x = e.clientX
          rig.turnBy(dx * 0.006, reduced)
        }}
        onPointerUp={() => (drag.current = null)}
        onPointerLeave={() => {
          drag.current = null
          rig.setDrift(0)
        }}
      >
        <GalleryBoundary onFail={onFail}>
          <div aria-hidden="true" className="lobby3d-canvas">
            <Canvas
              dpr={[1, 2]}
              camera={{ position: GALLERY_EYE, fov: 68, near: 0.1, far: 40 }}
              onCreated={({ gl, camera }) => {
                camera.rotation.order = 'YXZ'
                gl.domElement.addEventListener('webglcontextlost', onFail, { once: true })
              }}
            >
              <RoomScene
                room={room}
                works={works}
                faded={faded}
                active={active}
                rig={rig}
                motion={!reduced}
                stable={stable}
                onHover={setActive}
                onSelect={(i) => {
                  if (!dragged.current && document.documentElement.dataset.hunt !== 'true') go(i)
                }}
              />
            </Canvas>
          </div>
        </GalleryBoundary>
        <p className="lobby3d-hint" aria-hidden="true">
          Glissez pour regarder · flèches ← → pour changer d’œuvre
        </p>
      </div>
      <FrameNav roomName={room.name} works={works} active={active} faded={faded} reduced={reduced} onFocusWork={focusWork} onOpen={go} />
    </div>
  )
}
