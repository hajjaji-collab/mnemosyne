'use client'

import { useEffect, useState, useSyncExternalStore } from 'react'
import { emit } from '@/lib/events'
import { counterLabel, markFound, readFound, writeFound } from '@/lib/museum/anomalies'

const noop = () => () => {}
const onClient = () => true
const onServer = () => false

// Real controls keep working while hunting: only plain content is checked.
const INTERACTIVE = 'a, button, input, select, textarea, label, summary, [role="button"], [role="dialog"]'

/**
 * "Signaler une anomalie": a header toggle (magnifying glass). While it is on, clicking an
 * element marked data-anomaly counts it as found; clicking plain content says nothing is wrong.
 * Inherently interactive: renders nothing without JS.
 */
export function AnomalyHunt({ total }: { total: number }) {
  const hydrated = useSyncExternalStore(noop, onClient, onServer)
  const [hunting, setHunting] = useState(false)
  const [found, setFound] = useState<string[] | null>(null)
  const [message, setMessage] = useState('')
  const count = (found ?? (hydrated ? readFound() : [])).length

  useEffect(() => {
    const root = document.documentElement
    if (!hunting) {
      delete root.dataset.hunt
      return
    }
    root.dataset.hunt = 'true'

    function onClick(event: MouseEvent) {
      const target = event.target instanceof Element ? event.target : null
      if (!target || target.closest('[data-hunt-ui]')) return
      const hit = target.closest<HTMLElement>('[data-anomaly]')
      if (hit?.dataset.anomaly) {
        event.preventDefault()
        event.stopPropagation()
        const result = markFound(readFound(), hit.dataset.anomaly)
        writeFound(result.found)
        setFound(result.found)
        setMessage(
          result.isNew
            ? `Anomalie trouvée ! ${counterLabel(result.found.length, total)}.`
            : `Vous l'aviez déjà repérée. ${counterLabel(result.found.length, total)}.`,
        )
        emit({ type: 'anomaly-found', id: hit.dataset.anomaly, found: result.found.length, total })
        return
      }
      if (target.closest(INTERACTIVE)) return
      setMessage('Rien d’anormal ici…')
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') setHunting(false)
    }
    document.addEventListener('click', onClick, true)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('click', onClick, true)
      document.removeEventListener('keydown', onKey)
      delete root.dataset.hunt
    }
  }, [hunting, total])

  // Before hydration, keep the button's room (invisible and inert) so the header does not jump when it appears.
  if (!hydrated)
    return (
      <span aria-hidden="true" className="invisible inline-flex min-h-11 items-center gap-2 rounded-full border-2 px-4 font-bold">
        <span>🔍</span>
        Signaler une anomalie
      </span>
    )

  return (
    <div data-hunt-ui className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        aria-pressed={hunting}
        onClick={() => {
          setHunting((h) => !h)
          setMessage(hunting ? '' : 'Mode enquête : cliquez sur ce qui vous semble anormal. Échap pour arrêter.')
        }}
        className={`inline-flex min-h-11 items-center gap-2 rounded-full border-2 px-4 font-bold ${
          hunting ? 'border-sun bg-sun text-sun-ink' : 'border-white text-white hover:bg-white hover:text-night'
        }`}
      >
        <span aria-hidden="true">🔍</span>
        Signaler une anomalie
      </button>
      {(hunting || count > 0) && (
        <span className="text-sm font-bold text-white">{counterLabel(count, total)}</span>
      )}
      <p role="status" className={message ? 'w-full text-sm text-white' : 'sr-only'}>
        {message}
      </p>
    </div>
  )
}
