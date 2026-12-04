'use client'

import './threeConsole'
import { Canvas } from '@react-three/fiber'
import { FirstFrame } from './FirstFrame'
import { useRouter } from 'next/navigation'
import { Component, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { DOOR_FADED, readRoomIntegrity } from '@/lib/museum/integrity'
import { flags } from '@/lib/flags'
import type { FirstPerson } from './firstPerson'
import { FrameNav } from './FrameNav'
import { EXIT_TARGET, RoomScene } from './RoomScene'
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

type Props = {
  room: GalleryRoom
  works: GalleryWork[]
  reduced: boolean
  stable: boolean
  onFail: () => void
  /** 3D visit only: called instead of opening the exhibit page, so the visit can show a detail card. */
  onPick?: (i: number) => void
  /** 3D visit only: makes the entrance doorway a lit "SORTIE" that calls this. */
  onExit?: () => void
  /** Text of the hint over the canvas. */
  hint?: string
  /** Where the camera looks first. Defaults to the first work; the visit faces the back wall and its dated title. */
  startYaw?: number
  /** 3D visit only: the first-person controller (mouse look, walking, crosshair). */
  fp?: FirstPerson
  /** True while first-person mode is on: shows the crosshair and what it aims at. */
  playing?: boolean
}

export default function Room3D({ room, works, reduced, stable, onFail, onPick, onExit, hint, startYaw, fp, playing }: Props) {
  const router = useRouter()
  const yaws = useMemo(() => works.map((_, i) => yawTo(framePlacement(i, works.length).position)), [works])
  const [active, setActive] = useState(0)
  // The camera starts facing the first work.
  const [rig] = useState(() => {
    // In a room the visitor may look up and down a little more, to see the décor and the ceiling.
    const r = new CameraRig((22 * Math.PI) / 180)
    r.lookAt(startYaw ?? yaws[0] ?? 0, true)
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
      if (onPick) {
        focusWork(i)
        onPick(i)
        return
      }
      const href = works[i].href
      if (reduced) {
        router.push(href)
        return
      }
      focusWork(i)
      rig.startFly(i, performance.now())
      setTimeout(() => router.push(href), FLY_MS)
    },
    [works, reduced, router, focusWork, rig, onPick],
  )

  // False from the moment this view starts unmounting (layout cleanup runs before the canvas releases WebGL).
  const alive = useRef(true)
  useLayoutEffect(() => {
    alive.current = true
    return () => {
      alive.current = false
    }
  }, [])

  // First person: the crosshair's work (or the exit), and what a click does.
  const [aim, setAim] = useState<number | null>(null)
  // The canvas fades in after its first frames: no black box while the GPU compiles the scene.
  // Set on the element directly (no React state), so becoming ready never re-renders the scene.
  const canvasBox = useRef<HTMLDivElement>(null)
  const aimRef = useRef<number | null>(null)
  useEffect(() => {
    if (!fp) return
    return fp.attach(rig, () => {
      const i = aimRef.current
      if (i === null || rig.flying) return
      if (i === EXIT_TARGET) onExit?.()
      else go(i)
    })
  }, [fp, rig, go, onExit])
  const onAim = useCallback((i: number | null) => {
    aimRef.current = i
    setAim(i)
    if (i !== null && i !== EXIT_TARGET) setActive(i)
  }, [])
  const aimedWork = playing && aim !== null && aim !== EXIT_TARGET ? works[aim] : null
  const aimedExit = playing && aim === EXIT_TARGET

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
          <div aria-hidden="true" className="lobby3d-canvas" data-ready="false" ref={canvasBox}>
            <Canvas
              dpr={[1, 2]}
              camera={{ position: GALLERY_EYE, fov: 68, near: 0.1, far: 40 }}
              onCreated={({ gl, camera }) => {
                camera.rotation.order = 'YXZ'
                // Unmounting releases the context on purpose (leaving the hall for a room, and back):
                // only a loss while this view is still on screen is a real failure.
                gl.domElement.addEventListener('webglcontextlost', () => alive.current && onFail(), { once: true })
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
                onHover={(i) => !fp?.active && setActive(i)}
                onSelect={(i) => {
                  // While the mouse is captured, the crosshair handles clicks (fp.act).
                  if (fp?.active) return
                  if (!dragged.current && document.documentElement.dataset.hunt !== 'true') go(i)
                }}
                onExit={
                  onExit
                    ? () => {
                        // While the mouse is captured, the crosshair handles clicks (fp.act).
                        if (!fp?.active && !dragged.current) onExit()
                      }
                    : undefined
                }
                fp={fp}
                onAim={onAim}
                onWalkOut={onExit}
              />
              <FirstFrame onReady={() => canvasBox.current?.setAttribute('data-ready', 'true')} />
            </Canvas>
          </div>
          <p className="lobby3d-warming" aria-hidden="true">
            La salle s’éclaire…
          </p>
        </GalleryBoundary>
        {playing ? (
          <>
            <div className="fp-crosshair" aria-hidden="true" data-on={aimedWork || aimedExit ? 'true' : 'false'} />
            {aimedWork && (
              <p className="fp-target" aria-hidden="true" style={{ borderColor: room.colour }}>
                <span className="fp-target-key">Clic</span> Découvrir · <strong>{aimedWork.title}</strong>
                <span className="fp-target-meta"> · {aimedWork.year}</span>
              </p>
            )}
            {aimedExit && (
              <p className="fp-target" aria-hidden="true">
                <span className="fp-target-key">Clic</span> Sortie · <strong>retour au hall</strong>
              </p>
            )}
            <p className="lobby3d-hint" aria-hidden="true">
              Souris : regarder · ZQSD / WASD ou flèches : marcher · clic : découvrir une œuvre · sortie derrière vous · Échap : libérer la souris
            </p>
          </>
        ) : (
          <p className="lobby3d-hint" aria-hidden="true">
            {hint ?? 'Glissez pour regarder · flèches ← → pour changer d’œuvre'}
          </p>
        )}
      </div>
      <FrameNav
        roomName={room.name}
        works={works}
        active={active}
        faded={faded}
        // In the visit, a click always goes through go() (to show the detail card), even with reduced motion.
        reduced={reduced && !onPick}
        onFocusWork={focusWork}
        onOpen={go}
      />
    </div>
  )
}
