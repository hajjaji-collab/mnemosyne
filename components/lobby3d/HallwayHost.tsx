'use client'

import { usePathname } from 'next/navigation'
import { useCallback, useEffect, useRef, useState, type ComponentType } from 'react'
import { locate, type LocationContext } from '@/lib/museum/location'
import { motionReduced, readPrefs } from '@/lib/prefs'
import { useCapable } from './useCapable'

// No three.js import here: this file ships with every page. The scene (Hallway.tsx) loads in its own
// chunk, after the page is idle, and only on a computer that can show it with the setting on.

/** One walk. `from` is the page it started on: the walk has arrived once the address is different. */
type Trip = { id: number; label: string; detail: string; colour: string; start: number; from: string }
type HallwayScene = ComponentType<{ trip: Trip | null; onFail: () => void }>

/** Same value as WALK_MS in Hallway.tsx (not imported, so three.js stays out of this file's chunk). */
const WALK_MS = 1300
/** Time to read the door's name once the walk ends. */
const HOLD_MS = 250
/** Never cover the page longer than this, even if the next page is slow. */
const MAX_MS = 4000

/** True when the walk may play right now: setting on, motion allowed, no anomaly hunt in progress. */
function allowed(): boolean {
  const prefs = readPrefs()
  const system = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  return prefs.hallway && !motionReduced(prefs, system) && document.documentElement.dataset.hunt !== 'true'
}

/**
 * The internal page a click leads to, or null when the hallway should stay out of the way:
 * new tab or modified clicks, downloads, other sites, API routes, the same page (filters, anchors),
 * and links inside the 3D views and dialogs, which have their own transitions.
 */
function destination(e: MouseEvent): URL | null {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return null
  const a = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null
  if (!a || a.hasAttribute('download') || (a.target && a.target !== '_self')) return null
  if (a.closest('.lobby3d, .visit3d, [role="dialog"], [data-no-hallway]')) return null
  const url = new URL(a.href, window.location.href)
  if (url.origin !== window.location.origin || url.pathname.startsWith('/api/')) return null
  if (url.pathname === window.location.pathname) return null
  return url
}

/**
 * The 3D hallway between pages. On a click on an internal link, it covers the screen with a short walk
 * (about 1.3 s, a full 360° turn) toward a door named after the destination, while the browser loads
 * the page. It never delays navigation: the page loads underneath and shows as soon as the walk ends.
 * Escape or a click skips it. Off with reduced motion, with the "Couloir 3D" setting off, on phones,
 * and after any WebGL failure. The overlay is aria-hidden: Next's route announcer reads the new page.
 */
export function HallwayHost({ ctx }: { ctx: LocationContext }) {
  const capable = useCapable()
  const pathname = usePathname()
  const [Scene, setScene] = useState<HallwayScene | null>(null)
  const [failed, setFailed] = useState(false)
  const [trip, setTrip] = useState<Trip | null>(null)
  const nextId = useRef(1)
  const overlay = useRef<HTMLDivElement>(null)
  const arrived = trip !== null && pathname !== trip.from

  // Load the scene once the page is idle, so it never competes with the first paint.
  useEffect(() => {
    if (!capable || failed || Scene) return
    let cancelled = false
    const load = () => {
      if (!allowed()) return
      void import('./Hallway').then((m) => {
        if (!cancelled) setScene(() => m.default as HallwayScene)
      })
    }
    if ('requestIdleCallback' in window) {
      const id = window.requestIdleCallback(load, { timeout: 4000 })
      return () => {
        cancelled = true
        window.cancelIdleCallback(id)
      }
    }
    const id = setTimeout(load, 2500)
    return () => {
      cancelled = true
      clearTimeout(id)
    }
  }, [capable, failed, Scene])

  const stop = useCallback(() => setTrip(null), [])

  // Start a walk on clicks on internal links (capture phase: before Next's Link handles the click).
  useEffect(() => {
    if (!Scene || failed) return
    const onClick = (e: MouseEvent) => {
      const url = destination(e)
      if (!url || !allowed()) return
      const place = locate(url.pathname, ctx)
      // Cover the screen in this same event, before the next page can paint; React catches up right after.
      overlay.current?.classList.add('is-on')
      setTrip({
        id: nextId.current++,
        label: place.label,
        detail: place.detail,
        colour: place.colour,
        start: performance.now(),
        from: window.location.pathname,
      })
    }
    document.addEventListener('click', onClick, true)
    return () => document.removeEventListener('click', onClick, true)
  }, [Scene, failed, ctx])

  // Hide the hallway once the page has arrived and the walk is over; never stay longer than MAX_MS.
  useEffect(() => {
    if (!trip) return
    const elapsed = performance.now() - trip.start
    const wait = arrived ? Math.max(0, WALK_MS + HOLD_MS - elapsed) : Math.max(0, MAX_MS - elapsed)
    const id = window.setTimeout(stop, wait)
    return () => window.clearTimeout(id)
  }, [trip, arrived, stop])

  // Escape skips the walk.
  useEffect(() => {
    if (!trip) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && stop()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [trip, stop])

  if (!Scene || failed) return null
  return (
    <div ref={overlay} className={`hallway ${trip ? 'is-on' : ''}`} aria-hidden="true" onClick={stop} data-testid="hallway">
      <Scene trip={trip} onFail={() => setFailed(true)} />
      {trip && (
        <p className="hallway-caption">
          Vers <strong>{trip.label}</strong> · Échap ou clic pour passer
        </p>
      )}
    </div>
  )
}
