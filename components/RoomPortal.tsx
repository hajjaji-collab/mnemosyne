import Link from 'next/link'
import type { RoomInfo } from '@/lib/museum/catalogue'

const DARK_ROOMS = new Set(['espace', 'curiosites'])

/** An arched doorway to a room, wearing the room's ambiance. The name link covers the whole portal. */
export function RoomPortal({ room, count, headingLevel = 'h3' }: { room: RoomInfo; count: number; headingLevel?: 'h2' | 'h3' }) {
  const Heading = headingLevel
  return (
    <article className={`card portal ${DARK_ROOMS.has(room.id) ? 'portal-dark' : ''}`} data-portal={room.id}>
      <p className="portal-numeral numeral m-0" aria-hidden="true">
        {room.numeral}
      </p>
      <div className="grid content-start gap-1.5">
        <p className="eyebrow">{room.vibe}</p>
        <Heading className="text-2xl">
          <Link href={`/salles/${room.id}`} className="card-link no-underline hover:underline">
            <span className="sr-only">Salle {room.order} : </span>
            {room.name}
          </Link>
        </Heading>
        <p className="text-muted">{room.tagline}</p>
      </div>
      <p className="meta m-0 text-sm">
        {count} {count > 1 ? 'souvenirs' : 'souvenir'}
      </p>
    </article>
  )
}
