import Link from 'next/link'
import type { CSSProperties } from 'react'
import { anomalyOn, type RoomInfo } from '@/lib/museum/catalogue'
import type { TimelineLayout } from '@/lib/museum/timeline'

type Props = { layout: TimelineLayout; rooms: RoomInfo[]; room?: RoomInfo }

/**
 * The timeline is an ordered list of years. Without CSS it reads as a plain list.
 * Below 768px it is vertical; from 768px it is a horizontal true-scale axis.
 */
export function Timeline({ layout, rooms, room }: Props) {
  const count = layout.entries.reduce((n, e) => n + (e.type === 'year' ? e.exhibits.length : 0), 0)
  return (
    <div className="grid gap-6">
      <header className="prose-museum">
        <h1 className="mb-2 text-4xl">La frise {layout.from}–{layout.to}</h1>
        <p className="text-lg">
          Avant 2026, des faits réels. Après, mes souvenirs du futur, tels que je les rapporte de 2046.
        </p>
      </header>

      <nav aria-label="Filtrer la frise par salle">
        <ul className="flex flex-wrap gap-2">
          {[{ id: undefined, name: 'Toutes les salles' }, ...rooms].map((r) => {
            const active = r.id === room?.id
            return (
              <li key={r.id ?? 'toutes'}>
                <Link
                  href={r.id ? `/frise?room=${r.id}` : '/frise'}
                  aria-current={active ? 'page' : undefined}
                  className={`inline-flex min-h-11 items-center rounded-full border-2 px-4 font-bold no-underline ${
                    active ? 'border-ink bg-ink text-bg' : 'border-line text-ink hover:border-ink'
                  }`}
                >
                  {r.name}
                  {active && <span className="sr-only"> (filtre actif)</span>}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>

      <p role="status" className="text-muted">
        {count} souvenir{count > 1 ? 's' : ''}
        {room ? ` dans la salle ${room.name}` : ''}.
      </p>

      <div
        className="timeline-scroll"
        role="region"
        aria-label="Frise chronologique"
        tabIndex={0}
      >
        <ol className="timeline" style={{ '--timeline-columns': layout.columns } as CSSProperties}>
          {layout.entries.map((entry) =>
            entry.type === 'today' ? (
              <li key="today" className="timeline-today" style={{ '--col': entry.column } as CSSProperties}>
                <span className="timeline-today-label">
                  <span aria-hidden="true">▼ </span>Aujourd&apos;hui, {entry.year}
                </span>
                <span className="sr-only">. Les années suivantes sont des souvenirs du futur.</span>
              </li>
            ) : (
              <li
                key={entry.anomaly ? `${entry.year}-${entry.anomaly}` : entry.year}
                className={`timeline-year ${entry.year > 2026 ? 'is-futur' : 'is-fait'}${entry.anomaly ? ' is-echo' : ''}`}
                data-anomaly={entry.anomaly}
                style={{ '--col': entry.column } as CSSProperties}
              >
                <h2 className="timeline-year-label">{entry.year}</h2>
                <ul className="grid gap-2">
                  {entry.exhibits.map((e) => (
                    <li key={e.slug}>
                      <Link
                        href={`/oeuvres/${e.slug}`}
                        className="timeline-item"
                        data-anomaly={anomalyOn(e, 'exhibit-year')?.id}
                      >
                        <span aria-hidden="true">{e.kind === 'fait' ? '✔ ' : '✧ '}</span>
                        {e.title}
                        <span className="sr-only">{e.kind === 'fait' ? ' (fait réel)' : ' (souvenir du futur)'}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </li>
            ),
          )}
        </ol>
      </div>
      {layout.entries.length === 1 && <p>Aucun souvenir dans cette salle pour l&apos;instant.</p>}
    </div>
  )
}
