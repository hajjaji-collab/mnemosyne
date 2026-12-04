'use client'

import dynamic from 'next/dynamic'
import Link from 'next/link'
import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { FirstPerson, MOVE_KEYS } from './firstPerson'
import type { GalleryWork, LobbyDoor } from './types'

// Plain data types only (erased at build time): the 3D code never reads files (rule 4).
import type { VisitRoom } from '@/lib/museum/visit'

// The hall and each room load in their own chunk, the first time the visitor needs them.
const Lobby3D = dynamic(() => import('./Lobby3D'), { ssr: false, loading: () => <Loading text="Le hall s’allume…" /> })
const Room3D = dynamic(() => import('./Room3D'), { ssr: false, loading: () => <Loading text="La salle s’éclaire…" /> })

function Loading({ text }: { text: string }) {
  return (
    <div className="lobby3d-frame grid place-items-center">
      <p className="text-white">{text}</p>
    </div>
  )
}

type Props = {
  rooms: VisitRoom[]
  /** The hidden Salle 7 door, from the anomaly registry (never from rooms.yml). */
  hiddenDoor?: LobbyDoor
  /** Room to open first (deep link `?salle=espace`). */
  initialRoom?: string
  reduced: boolean
  stable: boolean
  onFail: () => void
}

const KIND_LABEL = { fait: 'Fait réel', futur: 'Souvenir du futur' } as const
const KIND_ICON = { fait: '✔', futur: '✧' } as const

/** Reads `?salle=` from the address bar: the room a link or the back button points to. */
function roomFromUrl(rooms: VisitRoom[]): string | null {
  const id = new URLSearchParams(window.location.search).get('salle')
  return rooms.some((r) => r.id === id) ? id : null
}

/**
 * The 3D visit: one experience that goes from the hall into a room and back, without leaving the page.
 * - The hall shows six doors lettered with each room's years. Choosing one opens the room in place.
 * - A room shows its works in chronological order, a plaque (number, name, years, count) and a list.
 *   Choosing a work shows a detail card; "Lire la fiche" opens its full page.
 * - Ways out: the "Retour au hall" button, Escape, the lit "SORTIE" doorway behind the visitor,
 *   and the browser's back button (each room has its own address, `?salle=<id>`).
 * Everything the canvas shows is also real HTML (links, headings, lists), so it works by keyboard
 * and with a screen reader; the canvases themselves are aria-hidden.
 */
export default function Visit3D({ rooms, hiddenDoor, initialRoom, reduced, stable, onFail }: Props) {
  const [roomId, setRoomId] = useState<string | null>(initialRoom ?? null)
  const [picked, setPicked] = useState<number | null>(null)
  // Door to face (and focus) when coming back to the hall: the room just left.
  const [lastRoom, setLastRoom] = useState<string | null>(null)
  const [announce, setAnnounce] = useState('')
  const [fullscreen, setFullscreen] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  // First-person mode: the mouse is captured on the whole visit, so it survives going from the hall to a room.
  const [fp] = useState(() => new FirstPerson())
  const [playing, setPlaying] = useState(false)
  const stoppedAt = useRef(0)
  const roomHeading = useRef<HTMLHeadingElement>(null)
  const cardHeading = useRef<HTMLHeadingElement>(null)

  const room = rooms.find((r) => r.id === roomId) ?? null
  // The room shown right now, readable from callbacks without re-creating them.
  const current = useRef<string | null>(roomId)

  const doors: LobbyDoor[] = rooms.map((r) => ({
    id: r.id,
    name: r.name,
    tagline: r.tagline,
    colour: r.colour,
    href: `/salles/${r.id}`,
    count: r.works.length,
    slugs: r.works.map((w) => w.slug),
    kind: 'room',
    span: r.spanLabel,
    spanPhrase: r.spanPhrase,
  }))
  if (hiddenDoor) doors.push(hiddenDoor)

  /** Shows a room (or the hall when id is null) and keeps the address bar in step. */
  const show = useCallback(
    (id: string | null, push: boolean) => {
      const target = rooms.find((r) => r.id === id) ?? null
      if (push) {
        const url = target ? `${window.location.pathname}?salle=${target.id}` : window.location.pathname
        window.history.pushState(null, '', url)
      }
      if (current.current && !target) setLastRoom(current.current)
      current.current = target?.id ?? null
      setRoomId(current.current)
      setPicked(null)
      setAnnounce(
        target
          ? `Vous entrez dans la salle ${target.numeral}, ${target.name} : ${target.works.length} souvenirs, ${target.spanPhrase}.`
          : 'Vous êtes dans le hall. Choisissez une porte.',
      )
    },
    [rooms],
  )

  // The browser's back and forward buttons move between the hall and the rooms.
  useEffect(() => {
    const onPop = () => show(roomFromUrl(rooms), false)
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [rooms, show])

  // Entering a room moves focus to its heading (without scrolling), so keyboard and screen reader users follow.
  useEffect(() => {
    if (room) roomHeading.current?.focus({ preventScroll: true })
  }, [room])

  useEffect(() => {
    const onChange = () => setFullscreen(document.fullscreenElement === box.current)
    document.addEventListener('fullscreenchange', onChange)
    return () => document.removeEventListener('fullscreenchange', onChange)
  }, [])

  /** Leaves first-person mode and gives the mouse back. */
  const stop = useCallback(() => {
    if (!fp.active) return
    fp.stop()
    stoppedAt.current = performance.now()
    setPlaying(false)
    if (document.pointerLockElement) document.exitPointerLock()
  }, [fp])

  /** Starts first-person mode, then asks for full screen and mouse capture (both optional). */
  const play = () => {
    const el = box.current
    if (!el) return
    fp.start()
    setPlaying(true)
    el.focus({ preventScroll: true })
    const lock = () => {
      try {
        const p = el.requestPointerLock() as unknown as Promise<void> | undefined
        p?.catch?.(() => {})
      } catch {
        // No mouse capture here: the mouse turns the head while it moves over the scene.
      }
    }
    if (!document.fullscreenElement && el.requestFullscreen) el.requestFullscreen().then(lock, lock)
    else lock()
  }

  // Input while first-person mode is on: mouse look, a click acts on the crosshair, the keys walk and turn.
  useEffect(() => {
    const el = box.current
    const inScene = (t: EventTarget | null) => t instanceof Element && !!t.closest('.lobby3d-frame')
    const onLock = () => {
      const on = document.pointerLockElement === el
      // Escape gives the captured mouse back: that also ends the mode.
      if (fp.captured && !on) stop()
      fp.setCaptured(on)
    }
    const onMove = (e: MouseEvent) => {
      if (fp.active && (fp.captured || inScene(e.target))) fp.rig?.lookBy(e.movementX, e.movementY)
    }
    const onDown = (e: MouseEvent) => {
      if (fp.active && e.button === 0 && (fp.captured || inScene(e.target))) fp.act?.()
    }
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (!fp.active) return
      if (e.key === 'Escape' && e.type === 'keydown') {
        e.preventDefault()
        e.stopPropagation()
        stop()
        return
      }
      if (!MOVE_KEYS.has(e.code)) return
      // Captured before the page's own handlers (door links use the arrows too).
      e.preventDefault()
      e.stopPropagation()
      fp.press(e.code, e.type === 'keydown')
    }
    const onBlur = () => fp.release()
    document.addEventListener('pointerlockchange', onLock)
    document.addEventListener('mousemove', onMove)
    document.addEventListener('mousedown', onDown)
    window.addEventListener('keydown', onKey, true)
    window.addEventListener('keyup', onKey, true)
    window.addEventListener('blur', onBlur)
    return () => {
      document.removeEventListener('pointerlockchange', onLock)
      document.removeEventListener('mousemove', onMove)
      document.removeEventListener('mousedown', onDown)
      window.removeEventListener('keydown', onKey, true)
      window.removeEventListener('keyup', onKey, true)
      window.removeEventListener('blur', onBlur)
      fp.stop()
      if (document.pointerLockElement === el) document.exitPointerLock()
    }
  }, [fp, stop])

  const toggleFullscreen = () => {
    if (document.fullscreenElement) void document.exitFullscreen()
    else void box.current?.requestFullscreen().catch(() => {})
  }

  const pick = (i: number) => {
    // Leave first-person mode, so the card can be read and its buttons clicked.
    stop()
    setPicked(i)
    // After the card renders, take focus there so its content is read and "Fermer" is one Tab away.
    requestAnimationFrame(() => cardHeading.current?.focus({ preventScroll: true }))
  }

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'Escape' || e.defaultPrevented) return
    // In full screen, the browser's own Escape leaves full screen first: nothing else to do here.
    if (document.fullscreenElement) return
    // The Escape that just ended first-person mode must not also leave the room.
    if (fp.active || performance.now() - stoppedAt.current < 400) return
    if (picked !== null) {
      e.preventDefault()
      setPicked(null)
      roomHeading.current?.focus({ preventScroll: true })
    } else if (room) {
      e.preventDefault()
      show(null, true)
    }
  }

  const work: GalleryWork | null = room && picked !== null ? room.works[picked] ?? null : null
  const startDoor = lastRoom ? Math.max(0, rooms.findIndex((r) => r.id === lastRoom)) : 0

  return (
    <div
      ref={box}
      tabIndex={-1}
      className={`visit3d grid gap-4 ${fullscreen ? 'visit3d-full' : ''} ${playing ? 'is-playing' : ''}`}
      onKeyDown={onKeyDown}
    >
      <div className="visit3d-bar">
        <nav aria-label="Où suis-je dans la visite 3D" className="visit3d-where">
          <ol>
            <li>
              {room ? (
                <button type="button" className="visit3d-crumb" onClick={() => show(null, true)}>
                  Hall
                </button>
              ) : (
                <span aria-current="location">Hall</span>
              )}
            </li>
            {room && (
              <li>
                <span aria-current="location">
                  Salle {room.numeral} · {room.name}
                </span>
              </li>
            )}
          </ol>
        </nav>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className="btn btn-room-play"
            onClick={() => (playing ? stop() : play())}
            aria-pressed={playing}
            aria-describedby="visite-fp-aide"
          >
            <span aria-hidden="true">◉</span> {playing ? 'Quitter la première personne' : 'Jouer en première personne'}
          </button>
          {room && (
            <button type="button" className="btn" onClick={() => show(null, true)}>
              <span aria-hidden="true">←</span> Retour au hall
            </button>
          )}
          <button type="button" className="btn" aria-pressed={fullscreen} onClick={toggleFullscreen}>
            <span aria-hidden="true">⛶</span> {fullscreen ? 'Quitter le plein écran' : 'Plein écran'}
          </button>
          <Link href="/" className="btn btn-ghost">
            Quitter la visite
          </Link>
        </div>
      </div>

      <p id="visite-fp-aide" className="visit3d-fp-help">
        Comme dans un jeu : la souris tourne la tête, <kbd>Z</kbd> <kbd>S</kbd> ou <kbd>↑</kbd> <kbd>↓</kbd> font
        avancer et reculer, <kbd>Q</kbd> <kbd>D</kbd> font un pas de côté (<kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd>{' '}
        <kbd>D</kbd> sur un clavier anglais), <kbd>←</kbd> <kbd>→</kbd> tournent. Le viseur au centre choisit une porte
        ou un tableau, un clic l&apos;ouvre. Traversez une porte pour entrer, repassez la sortie pour revenir au hall.{' '}
        <kbd>Échap</kbd> quitte ce mode.
      </p>

      <p className="sr-only" aria-live="polite">
        {announce}
      </p>

      {room ? (
        <div className="visit3d-room">
          <div className="relative min-w-0">
            <Room3D
              key={room.id}
              room={{ id: room.id, name: room.name, numeral: room.numeral, vibe: room.vibe, colour: room.colour, span: room.spanLabel, quote: room.quote }}
              works={room.works}
              reduced={reduced}
              stable={stable}
              onFail={onFail}
              onPick={pick}
              onExit={() => show(null, true)}
              startYaw={0}
              fp={fp}
              playing={playing}
              hint="Glissez · cliquez un tableau · sortie derrière vous"
            />
            {/* The room's plaque over the canvas: what this room holds, at a glance. */}
            <div className="visit3d-plaque" aria-hidden="true" style={{ borderColor: room.colour }}>
              <p className="visit3d-plaque-num">Salle {room.numeral}</p>
              <p className="visit3d-plaque-name">{room.name}</p>
              <p className="visit3d-plaque-meta">
                {room.spanLabel} · {room.works.length} souvenirs
              </p>
            </div>
          </div>

          <aside className="visit3d-panel" aria-labelledby="visite-salle-titre">
            <p className="eyebrow">
              Salle {room.numeral} · {room.vibe}
            </p>
            <h2 id="visite-salle-titre" ref={roomHeading} tabIndex={-1} className="text-3xl">
              {room.name}
            </h2>
            <p>{room.tagline}</p>
            <p className="meta text-muted">
              {room.works.length} souvenirs, {room.spanPhrase} : {room.summary}.
            </p>
            <figure className="visit3d-quote" style={{ borderColor: room.colour }}>
              <blockquote lang="fr">
                <p>« {room.quote.text} »</p>
              </blockquote>
              <figcaption>
                {room.quote.author}, <cite>{room.quote.source}</cite>
              </figcaption>
              <p className="visit3d-quote-meaning">{room.quote.meaning}</p>
              <p className="visit3d-quote-where">Gravée en haut des murs de la salle : la citation à droite, son sens à gauche.</p>
            </figure>

            {work ? (
              <article className="visit3d-card" aria-labelledby="visite-oeuvre-titre">
                <p className="meta m-0">
                  <span aria-hidden="true">{KIND_ICON[work.kind ?? 'fait']} </span>
                  {KIND_LABEL[work.kind ?? 'fait']} · {work.year}
                </p>
                <h3 id="visite-oeuvre-titre" ref={cardHeading} tabIndex={-1} className="text-2xl">
                  {work.title}
                </h3>
                {work.falc && <p>{work.falc}</p>}
                <p className="flex flex-wrap gap-2">
                  <Link href={work.href} className="btn">
                    Lire la fiche complète
                  </Link>
                  <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={() => {
                      setPicked(null)
                      roomHeading.current?.focus({ preventScroll: true })
                    }}
                  >
                    Fermer
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={() => {
                      setPicked(null)
                      play()
                    }}
                  >
                    Continuer en première personne
                  </button>
                </p>
              </article>
            ) : (
              <p className="visit3d-tip">
                Cliquez un tableau, ou choisissez une œuvre dans la liste sous la salle, pour la découvrir ici.
              </p>
            )}

            <p className="text-sm">
              <Link href={`/salles/${room.id}`}>Voir cette salle en page classique</Link>
            </p>
          </aside>
        </div>
      ) : (
        <Lobby3D
          key={lastRoom ?? 'hall'}
          doors={doors}
          reduced={reduced}
          stable={stable}
          onFail={onFail}
          onEnter={(i) => show(rooms[i]?.id ?? null, true)}
          startDoor={startDoor}
          focusOnMount={lastRoom !== null && !playing}
          fp={fp}
          playing={playing}
          hint="Glissez pour tourner · cliquez une porte pour entrer · ← → puis Entrée au clavier"
        />
      )}
    </div>
  )
}
