import Link from 'next/link'
import { anomalyOn, getTimeline, type RoomInfo } from '@/lib/museum/catalogue'

const TODAY = 2026

/**
 * A room's own timeline: its works in year order, with "Aujourd'hui" between real facts and
 * memories of the future. A plain ordered list (reads fine without CSS); horizontal from 768px.
 */
export function RoomTimeline({ room }: { room: RoomInfo }) {
  const groups = getTimeline({ room: room.id })
  if (groups.length === 0) return null
  const todayAt = groups.findIndex((g) => g.year > TODAY)
  const first = groups[0].year
  const last = groups[groups.length - 1].year

  return (
    <section aria-labelledby="titre-frise-salle" className="grid gap-4">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2 id="titre-frise-salle" className="text-2xl">
          La frise de la salle
        </h2>
        <p className="meta text-muted">
          {first} → {last} ·{' '}
          <Link href={`/frise?room=${room.id}`}>voir sur la grande frise</Link>
        </p>
      </div>
      <ol className="room-timeline">
        {groups.map((g, i) => (
          <li key={g.anomaly ? `${g.year}-${g.anomaly}` : g.year} className="contents">
            {i === todayAt && (
              <span className="room-timeline-today" aria-hidden="true">
                Aujourd&apos;hui · {TODAY}
              </span>
            )}
            <div className={`room-timeline-step ${g.year > TODAY ? 'is-futur' : 'is-fait'}`} data-anomaly={g.anomaly}>
              <p className="room-timeline-year">
                {g.year}
                <span className="sr-only">{g.year > TODAY ? ', souvenir du futur' : ', fait réel'}</span>
              </p>
              <ul className="grid gap-1">
                {g.exhibits.map((e) => (
                  <li key={e.slug}>
                    <Link href={`/oeuvres/${e.slug}`} data-anomaly={anomalyOn(e, 'exhibit-year')?.id}>
                      {e.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}
