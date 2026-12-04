'use client'

import Link from 'next/link'
import { useRef, type KeyboardEvent, type MouseEvent } from 'react'
import type { GalleryWork } from './types'

type Props = {
  roomName: string
  works: GalleryWork[]
  active: number
  faded: boolean[]
  reduced: boolean
  onFocusWork: (i: number) => void
  onOpen: (i: number) => void
}

/**
 * The works as real HTML links (the canvas is aria-hidden). Left/right arrows move focus
 * between them (roving tabindex) and turn the camera; Enter opens the work.
 */
export function FrameNav({ roomName, works, active, faded, reduced, onFocusWork, onOpen }: Props) {
  const links = useRef<(HTMLAnchorElement | null)[]>([])

  const onKeyDown = (e: KeyboardEvent<HTMLAnchorElement>, i: number) => {
    const n = works.length
    let to: number
    if (e.key === 'ArrowRight') to = (i + 1) % n
    else if (e.key === 'ArrowLeft') to = (i - 1 + n) % n
    else if (e.key === 'Home') to = 0
    else if (e.key === 'End') to = n - 1
    else return
    e.preventDefault()
    links.current[to]?.focus()
  }

  const onClick = (e: MouseEvent<HTMLAnchorElement>, i: number) => {
    if (e.defaultPrevented || reduced || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return
    e.preventDefault()
    onOpen(i)
  }

  const work = works[active]

  return (
    <nav aria-label={`Œuvres de la salle ${roomName}, vue immersive`} className="lobby3d-nav">
      <ul className="flex flex-wrap gap-2">
        {works.map((w, i) => (
          <li key={w.slug}>
            <Link
              ref={(el) => {
                links.current[i] = el
              }}
              href={w.href}
              tabIndex={i === active ? 0 : -1}
              className="lobby3d-door"
              aria-current={i === active ? 'true' : undefined}
              onFocus={() => onFocusWork(i)}
              onMouseEnter={() => onFocusWork(i)}
              onKeyDown={(e) => onKeyDown(e, i)}
              onClick={(e) => onClick(e, i)}
            >
              <span className="mr-1.5 font-mono text-xs opacity-80">{w.year}</span>
              {w.title}
              {faded[i] && <span className="sr-only">, souvenir qui s’efface</span>}
            </Link>
          </li>
        ))}
      </ul>
      {work && (
        <p className="lobby3d-info" aria-hidden="true">
          <span className="font-mono text-sm">{work.year}</span> · <strong>{work.title}</strong>
          {faded[active] ? ' · mémoire qui s’efface' : ''}
          {!work.image ? ' · en restauration' : ''}
        </p>
      )}
    </nav>
  )
}
