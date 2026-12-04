import Link from 'next/link'
import { flags } from '@/lib/flags'
import { hasImage, type Exhibit, type ExhibitKind, type RoomInfo } from '@/lib/museum/catalogue'
import { spanLabel, yearSpan } from '@/lib/museum/visit'
import { RoomSwitch } from './lobby3d/RoomSwitch'
import { RoomTimeline } from './RoomTimeline'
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
    <div className="grid gap-10" data-room={room.id}>
      <RoomTracker room={room.id} />
      <header className="room-hero">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 md:grid-cols-[auto_1fr] md:items-end">
          <p className="room-hero-numeral m-0" aria-hidden="true">
            {room.numeral}
          </p>
          <div className="grid gap-3">
            <nav aria-label="Fil d'Ariane" className="text-sm">
              <Link href="/">Hall</Link> › <Link href="/salles">Salles</Link> ›{' '}
              <span aria-current="page">{room.name}</span>
            </nav>
            <p className="eyebrow">
              <span className="sr-only">Salle {room.order}, </span>
              <span aria-hidden="true">Salle {room.numeral} · </span>
              {room.vibe}
            </p>
            <h1 className="text-4xl sm:text-6xl">{room.name}</h1>
            <p className="max-w-2xl text-lg">{room.tagline}</p>
            <p className="max-w-2xl text-muted">{room.decor}</p>
            <figure className="room-epigraph">
              <blockquote lang="fr">
                <p>« {room.quote.text} »</p>
              </blockquote>
              <figcaption>
                — {room.quote.author}, <cite>{room.quote.source}</cite>
              </figcaption>
              <p className="room-epigraph-meaning">{room.quote.meaning}</p>
            </figure>
          </div>
        </div>
      </header>

      {flags.immersive && (
        // Plain props built on the server (rule 4): the 3D code never reads files.
        <RoomSwitch
          room={{ id: room.id, name: room.name, numeral: room.numeral, vibe: room.vibe, colour: room.colour, span: spanLabel(yearSpan(exhibits)), quote: room.quote }}
          works={exhibits.map((e) => ({
            slug: e.slug,
            title: e.title,
            year: e.year,
            href: `/oeuvres/${e.slug}`,
            image: hasImage(e) ? e.image : null,
          }))}
        />
      )}

      <RoomTimeline room={room} />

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
                      active ? 'border-room bg-room text-[var(--room-ink)]' : 'border-line bg-surface text-ink hover:border-ink'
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
          <ul className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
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
        <ul className="flex flex-wrap gap-3">
          {otherRooms.map((r) => (
            <li key={r.id}>
              <Link href={`/salles/${r.id}`} className="btn btn-ghost">
                <span className="numeral" aria-hidden="true">
                  {r.numeral}
                </span>
                {r.name}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  )
}
