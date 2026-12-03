import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getExhibits, getRoom, getRooms } from '@/lib/museum/catalogue'

// S0: minimal room page so breadcrumbs work. S1 adds cards and the fait/futur filter.
export function generateStaticParams() {
  return getRooms().map((r) => ({ room: r.id }))
}

export async function generateMetadata({ params }: PageProps<'/salles/[room]'>): Promise<Metadata> {
  const room = getRoom((await params).room)
  return room ? { title: room.name, description: room.tagline } : {}
}

export default async function RoomPage({ params }: PageProps<'/salles/[room]'>) {
  const room = getRoom((await params).room)
  if (!room) notFound()
  const exhibits = getExhibits({ room: room.id })

  return (
    <div className="grid gap-6">
      <header className="prose-museum">
        <h1 className="mb-2 text-4xl">{room.name}</h1>
        <p className="text-lg text-muted">{room.tagline}</p>
      </header>
      {exhibits.length === 0 ? (
        <p>Cette salle se remplit encore de souvenirs. Revenez bientôt.</p>
      ) : (
        <ul className="list-disc pl-6">
          {exhibits.map((e) => (
            <li key={e.slug}>
              <Link href={`/oeuvres/${e.slug}`}>{e.title}</Link> ({e.year})
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
