'use client'

import Link from 'next/link'
import { useSyncExternalStore } from 'react'
import {
  findCurrent,
  findNext,
  formatDuration,
  formatHour,
  minutesLeft,
  type Exhibition,
} from '@/lib/museum/schedule'

type Props = {
  schedule: Exhibition[]
  titles: Record<string, string>
  /** Server time when the HTML was rendered; used without JS and during hydration. */
  renderedAt: number
  headingLevel?: 'h2' | 'h3'
}

const TICK = 30_000
const subscribe = (cb: () => void) => {
  const id = setInterval(cb, TICK)
  return () => clearInterval(id)
}
const clientNow = () => Math.floor(Date.now() / TICK) * TICK

/** The exhibition open right now, with its countdown. Recomputed in the browser every 30 s. */
export function ExhibitionNow({ schedule, titles, renderedAt, headingLevel = 'h3' }: Props) {
  const now = new Date(useSyncExternalStore(subscribe, clientNow, () => renderedAt))
  const current = findCurrent(schedule, now)
  const next = findNext(schedule, now)
  const left = minutesLeft(schedule, now)
  const Heading = headingLevel

  return (
    <div className="grid gap-3">
      <p className="font-bold uppercase tracking-widest text-muted">
        En ce moment, de {formatHour(current.from)} à {formatHour(current.to)}
      </p>
      <Heading className="text-2xl sm:text-3xl">{current.title}</Heading>
      <p className="text-lg">{current.pitch}</p>
      <ul className="grid gap-2 sm:grid-cols-3">
        {current.exhibits.map((slug) => (
          <li key={slug}>
            <Link
              href={`/oeuvres/${slug}`}
              className="flex h-full min-h-11 items-center rounded-lg border-2 border-line bg-bg p-3 font-bold hover:border-ink"
            >
              {titles[slug] ?? slug}
            </Link>
          </li>
        ))}
      </ul>
      <p>
        <span className="inline-flex items-center gap-2 rounded-full bg-sun px-3 py-1 font-bold text-sun-ink">
          <span aria-hidden="true">⧗</span>
          Fermeture dans {formatDuration(left)}
        </span>
      </p>
      <p className="text-muted">
        Ensuite, à {formatHour(next.from)} : « {next.title} ».
      </p>
    </div>
  )
}
