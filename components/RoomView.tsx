import Link from 'next/link'
import type { Exhibit, ExhibitKind, RoomInfo } from '@/lib/museum/catalogue'
import { ExhibitCard } from './ExhibitCard'
import { RoomTracker } from './RoomTracker'

const filters = [
  { kind: 'tous', label: 'Tous', icon: '◎' },
  { kind: 'fait', label: 'Faits réels', icon: '✔' },
  { kind: 'futur', label: 'Souvenirs du futur', icon: '✧' },
] as const

type Props = {
  room: RoomInfo
  exhibits: Exhibit[]
  kind: ExhibitKind | 'tous'
  otherRooms: RoomInfo[]
}

/** A room: intro, fait/futur/tous filter (plain ?kind= links, no JS) and the exhibit grid. */
export function RoomView({ room, exhibits, kind, otherRooms }: Props) {
  const count = exhibits.length
  return (
    <div className="grid gap-8">
      <RoomTracker room={room.id} />
      <nav aria-label="Fil d'Ariane" className="text-sm">
        <Link href="/">Hall</Link> › <span aria-current="page">{room.name}</span>
      </nav>

      <header className="prose-museum border-l-8 pl-4" style={{ borderColor: room.colour }}>
        <p className="!mb-1 font-bold text-muted">Salle {room.order}</p>
        <h1 className="mb-2 text-4xl">{room.name}</h1>
        <p className="text-lg text-muted">{room.tagline}</p>
      </header>

      <section aria-labelledby="titre-souvenirs" className="grid gap-4">
        <h2 id="titre-souvenirs" className="text-2xl">
          Les souvenirs de la salle
        </h2>
        <nav aria-label="Filtrer les souvenirs">
          <ul className="flex flex-wrap gap-2">
            {filters.map((f) => {
              const active = f.kind === kind
              const href = f.kind === 'tous' ? `/salles/${room.id}` : `/salles/${room.id}?kind=${f.kind}`
              return (
                <li key={f.kind}>
                  <Link
                    href={href}
                    aria-current={active ? 'page' : undefined}
                    className={`inline-flex min-h-11 items-center gap-1.5 rounded-full border-2 px-4 font-bold no-underline ${
                      active ? 'border-ink bg-ink text-bg' : 'border-line text-ink hover:border-ink'
                    }`}
                  >
                    <span aria-hidden="true">{f.icon}</span>
                    {f.label}
                    {active && <span className="sr-only"> (filtre actif)</span>}
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>
        <p role="status" className="text-muted">
          {count === 0
            ? 'Aucun souvenir ici pour ce filtre… pour l’instant.'
            : `${count} ${count > 1 ? 'souvenirs affichés' : 'souvenir affiché'}.`}
        </p>
        {count > 0 && (
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {exhibits.map((e) => (
              <li key={e.slug}>
                <ExhibitCard exhibit={e} headingLevel="h3" />
              </li>
            ))}
          </ul>
        )}
      </section>

      <nav aria-labelledby="titre-autres-salles" className="border-t border-line pt-6">
        <h2 id="titre-autres-salles" className="mb-3 text-xl">
          Autres salles
        </h2>
        <ul className="flex flex-wrap gap-x-6 gap-y-2">
          {otherRooms.map((r) => (
            <li key={r.id}>
              <Link href={`/salles/${r.id}`}>{r.name}</Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  )
}
