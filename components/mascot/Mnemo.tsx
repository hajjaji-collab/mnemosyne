'use client'

import Link from 'next/link'
import { useEffect, useId, useRef, useState, useSyncExternalStore } from 'react'
import { emit, on } from '@/lib/events'
import { readPrefs, writePrefs, type Prefs } from '@/lib/prefs'
import { MnemoFigure } from './MnemoFigure'
import {
  GREETING,
  IDLE_SECONDS,
  react,
  shouldSpeak,
  WHY_FADING,
  type HelpAction,
  type Level,
  type Line,
  type MascotContext,
} from './reducer'

const noop = () => () => {}
const onClient = () => true
const onServer = () => false
const GREETED_KEY = 'mnemo:greeted'
const SMALL_SCREEN = '(max-width: 639px)'

const levels: { value: Level; label: string }[] = [
  { value: 'discret', label: 'Discret (seulement si je demande)' },
  { value: 'normal', label: 'Normal' },
  { value: 'bavard', label: 'Bavard' },
]

/** A soft two-note chime, only if the visitor turned sound on. */
function chime() {
  try {
    const AudioCtx = window.AudioContext
    if (!AudioCtx) return
    const ctx = new AudioCtx()
    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0.05, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.5)
    gain.connect(ctx.destination)
    ;[660, 880].forEach((freq, i) => {
      const osc = ctx.createOscillator()
      osc.frequency.value = freq
      osc.connect(gain)
      osc.start(ctx.currentTime + i * 0.12)
      osc.stop(ctx.currentTime + 0.5)
    })
    setTimeout(() => ctx.close(), 800)
  } catch {
    // No audio: Mnémo stays silent, which is the default anyway.
  }
}

type Props = MascotContext & { reflectionAnomaly?: string }

/**
 * Mnémo, the mascot. Docked in a corner, never steals focus, never blocks content:
 * on small screens it only shows a badge until the visitor opens it.
 * Inherently interactive: renders nothing without JS or with flags.mascot off.
 */
export function Mnemo({ rooms, titles, reflectionAnomaly }: Props) {
  const hydrated = useSyncExternalStore(noop, onClient, onServer)
  const [settings, setSettings] = useState<Prefs['mascot'] | null>(null)
  const [open, setOpen] = useState(false)
  const [line, setLine] = useState<Line>(GREETING)
  const [unread, setUnread] = useState(false)
  const [announce, setAnnounce] = useState('')
  const [stranger, setStranger] = useState(false)
  const toggleRef = useRef<HTMLButtonElement>(null)
  const panelId = useId()
  const mascot = settings ?? (hydrated ? readPrefs().mascot : null)

  // Keep the latest values for event listeners without re-subscribing.
  const live = useRef({ mascot, rooms, titles })
  useEffect(() => {
    live.current = { mascot, rooms, titles }
  })

  function save(next: Prefs['mascot']) {
    setSettings(next)
    writePrefs({ ...readPrefs(), mascot: next })
  }

  function say(next: Line, asked: boolean) {
    setLine(next)
    const m = live.current.mascot
    if (!m) return
    if (!asked && !shouldSpeak(next, m.level)) return
    setAnnounce(next.text)
    if (!m.muted) chime()
    // Unprompted lines never pop over the content on small screens or when minimised.
    if (!asked && (m.minimised || window.matchMedia(SMALL_SCREEN).matches)) setUnread(true)
    else setOpen(true)
  }
  const sayRef = useRef(say)
  useEffect(() => {
    sayRef.current = say
  })

  // React to museum events.
  useEffect(() => {
    if (!hydrated) return
    return on((event) => {
      const next = react(event, { rooms: live.current.rooms, titles: live.current.titles })
      if (next) sayRef.current(next, false)
    })
  }, [hydrated])

  // Greet once per browser session.
  useEffect(() => {
    if (!hydrated) return
    try {
      if (sessionStorage.getItem(GREETED_KEY)) return
      sessionStorage.setItem(GREETED_KEY, '1')
    } catch {
      return
    }
    const id = setTimeout(() => sayRef.current(GREETING, false), 1200)
    return () => clearTimeout(id)
  }, [hydrated])

  // Idle detection: after 45 s without input, emit "idle" once, and the reflection flickers.
  useEffect(() => {
    if (!hydrated) return
    let timer: ReturnType<typeof setTimeout>
    let flash: ReturnType<typeof setTimeout>
    const arm = () => {
      clearTimeout(timer)
      timer = setTimeout(() => {
        emit({ type: 'idle', seconds: IDLE_SECONDS })
        setStranger(true)
        flash = setTimeout(() => setStranger(false), 140)
      }, IDLE_SECONDS * 1000)
    }
    const events = ['pointerdown', 'pointermove', 'keydown', 'scroll', 'touchstart'] as const
    events.forEach((e) => window.addEventListener(e, arm, { passive: true }))
    arm()
    return () => {
      clearTimeout(timer)
      clearTimeout(flash)
      events.forEach((e) => window.removeEventListener(e, arm))
    }
  }, [hydrated])

  // Escape closes the bubble; focus goes back to the toggle only if it was inside.
  useEffect(() => {
    if (!open) return
    function onKey(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
      const panel = document.getElementById(panelId)
      const inside = panel?.contains(document.activeElement)
      setOpen(false)
      if (inside) toggleRef.current?.focus()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, panelId])

  if (!hydrated || !mascot) return null

  function help(action: HelpAction) {
    if (action === 'why') say(WHY_FADING, true)
  }

  const pose = open ? line.pose : unread ? 'talking' : 'idle'

  return (
    <aside aria-label="Mnémo, le guide du musée" className="mnemo" data-minimised={mascot.minimised}>
      <p className="sr-only" aria-live="polite">
        {announce}
      </p>

      {open && (
        <div id={panelId} className="mnemo-bubble" role="group" aria-label="Bulle de Mnémo">
          <div className="flex items-start justify-between gap-3">
            <p className="font-bold">Mnémo</p>
            <button
              type="button"
              onClick={() => {
                setOpen(false)
                toggleRef.current?.focus()
              }}
              className="mnemo-icon-button"
            >
              <span aria-hidden="true">✕</span>
              <span className="sr-only">Fermer la bulle</span>
            </button>
          </div>
          <p className="mnemo-text">{line.text}</p>

          <ul className="grid gap-2" aria-label="Ce que Mnémo peut faire">
            <li>
              <Link href="/copilote" className="mnemo-action" onClick={() => emit({ type: 'copilot-open' })}>
                <span aria-hidden="true">✦ </span>Prépare ma visite
              </Link>
            </li>
            <li>
              <Link href="/visites/express/1" className="mnemo-action">
                <span aria-hidden="true">▶ </span>Lancer la visite express
              </Link>
            </li>
            <li>
              <button type="button" className="mnemo-action" onClick={() => help('why')}>
                <span aria-hidden="true">? </span>Pourquoi les images s’effacent ?
              </button>
            </li>
          </ul>

          <details className="mnemo-settings">
            <summary>Réglages de Mnémo</summary>
            <div className="mt-2 grid gap-2">
              <label className="flex items-center gap-2">
                <span>Bavardage</span>
                <select
                  value={mascot.level}
                  onChange={(e) => save({ ...mascot, level: e.target.value as Level })}
                  className="min-h-11 rounded border-2 border-line bg-bg px-2 text-ink"
                >
                  {levels.map((l) => (
                    <option key={l.value} value={l.value}>
                      {l.label}
                    </option>
                  ))}
                </select>
              </label>
              <button
                type="button"
                aria-pressed={!mascot.muted}
                onClick={() => save({ ...mascot, muted: !mascot.muted })}
                className="mnemo-action"
              >
                <span aria-hidden="true">{mascot.muted ? '🔇 ' : '🔔 '}</span>
                Son : {mascot.muted ? 'coupé' : 'activé'}
              </button>
              <button
                type="button"
                onClick={() => {
                  save({ ...mascot, minimised: true })
                  setOpen(false)
                  toggleRef.current?.focus()
                }}
                className="mnemo-action"
              >
                <span aria-hidden="true">▾ </span>Réduire Mnémo
              </button>
            </div>
          </details>
        </div>
      )}

      <button
        ref={toggleRef}
        type="button"
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        onClick={() => {
          setUnread(false)
          if (mascot.minimised) save({ ...mascot, minimised: false })
          setOpen((o) => !o)
        }}
        className="mnemo-toggle"
      >
        <span className="mnemo-avatar">
          <MnemoFigure pose={pose} strangerInReflection={stranger} reflectionAnomaly={reflectionAnomaly} />
        </span>
        <span className="sr-only">
          {open ? 'Fermer Mnémo' : unread ? 'Ouvrir Mnémo (nouveau message)' : 'Ouvrir Mnémo, le guide'}
        </span>
        {unread && !open && (
          <span className="mnemo-badge" aria-hidden="true">
            1
          </span>
        )}
      </button>
    </aside>
  )
}
