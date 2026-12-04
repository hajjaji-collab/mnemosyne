'use client'

import Link from 'next/link'
import { useEffect, useRef, type KeyboardEvent, type MouseEvent } from 'react'
import type { LobbyDoor } from './types'

type Props = {
  doors: LobbyDoor[]
  active: number
  faded: boolean[]
  reduced: boolean
  onFocusDoor: (i: number) => void
  onOpen: (i: number) => void
  /** Puts keyboard focus on the active door when the hall appears (used when coming back from a room). */
  focusOnMount?: boolean
}

/**
 * The doors as real HTML links: they carry all the content (the canvas is aria-hidden).
 * Left/right arrows move focus between them (roving tabindex) and turn the camera; Enter opens.
 */
export function DoorNav({ doors, active, faded, reduced, onFocusDoor, onOpen, focusOnMount = false }: Props) {
  const links = useRef<(HTMLAnchorElement | null)[]>([])

  useEffect(() => {
    if (focusOnMount) links.current[active]?.focus({ preventScroll: true })
    // Only when the hall first appears, not on every change of door.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const onKeyDown = (e: KeyboardEvent<HTMLAnchorElement>, i: number) => {
    const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
    const to = e.key === 'Home' ? 0 : e.key === 'End' ? doors.length - 1 : (i + step + doors.length) % doors.length
    if (step === 0 && e.key !== 'Home' && e.key !== 'End') return
    e.preventDefault()
    links.current[to]?.focus()
  }

  const onClick = (e: MouseEvent<HTMLAnchorElement>, i: number) => {
    // Let the browser handle new tabs, and the anomaly hunt handle its own clicks.
    if (e.defaultPrevented || reduced || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return
    e.preventDefault()
    onOpen(i)
  }

  const door = doors[active]

  return (
    <nav aria-label="Salles du musée" className="lobby3d-nav">
      <ul className="flex flex-wrap gap-2">
        {doors.map((d, i) => (
          <li key={d.id}>
            <Link
              ref={(el) => {
                links.current[i] = el
              }}
              href={d.href}
              prefetch={d.kind === 'room' ? undefined : false}
              tabIndex={i === active ? 0 : -1}
              className={`lobby3d-door ${d.kind === 'hidden' ? 'lobby3d-door-hidden' : ''}`}
              style={{ borderColor: d.colour }}
              aria-current={i === active ? 'true' : undefined}
              data-anomaly={d.kind === 'hidden' ? d.id : undefined}
              onFocus={() => onFocusDoor(i)}
              onMouseEnter={() => onFocusDoor(i)}
              onKeyDown={(e) => onKeyDown(e, i)}
              onClick={(e) => onClick(e, i)}
            >
              {d.name}
              {d.kind === 'room' && (
                <span className="sr-only">
                  , {d.tagline}, {d.count} {d.count > 1 ? 'souvenirs' : 'souvenir'}
                  {d.spanPhrase ? `, ${d.spanPhrase}` : ''}
                  {faded[i] ? ', souvenirs qui s’effacent' : ''}
                </span>
              )}
            </Link>
          </li>
        ))}
      </ul>
      {door && (
        <div className="lobby3d-info" aria-hidden="true">
          <p className="font-bold" style={{ color: 'inherit' }}>
            <span className="lobby3d-swatch" style={{ background: door.colour }} /> {door.name}
          </p>
          <p>{door.kind === 'room' ? door.tagline : '…cette porte n’était pas sur les plans.'}</p>
          {door.kind === 'room' && (
            <p className="text-muted">
              {door.count} {door.count > 1 ? 'souvenirs' : 'souvenir'}
              {door.span ? ` · ${door.span}` : ''}
              {faded[active] ? ' · mémoire qui s’efface' : ''}
            </p>
          )}
        </div>
      )}
    </nav>
  )
}
