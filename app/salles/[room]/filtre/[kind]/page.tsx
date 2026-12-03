import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { RoomView } from '@/components/RoomView'
import { getExhibits, getRoom, getRooms, type ExhibitKind } from '@/lib/museum/catalogue'

// Target of the "/salles/[room]?kind=…" rewrite (next.config.ts). Statically generated.
const kinds = ['fait', 'futur'] as const satisfies readonly ExhibitKind[]
const isKind = (k: string): k is ExhibitKind => (kinds as readonly string[]).includes(k)

export function generateStaticParams() {
  return getRooms().flatMap((r) => kinds.map((kind) => ({ room: r.id, kind })))
}

export async function generateMetadata({ params }: PageProps<'/salles/[room]/filtre/[kind]'>): Promise<Metadata> {
  const { room: id, kind } = await params
  const room = getRoom(id)
  if (!room) return {}
  const label = kind === 'fait' ? 'faits réels' : 'souvenirs du futur'
  return {
    title: `${room.name} (${label})`,
    description: room.tagline,
    alternates: { canonical: `/salles/${room.id}` },
  }
}

export default async function FilteredRoomPage({ params }: PageProps<'/salles/[room]/filtre/[kind]'>) {
  const { room: id, kind } = await params
  const room = getRoom(id)
  if (!room || !isKind(kind)) notFound()
  return (
    <RoomView
      room={room}
      kind={kind}
      exhibits={getExhibits({ room: room.id, kind })}
      otherRooms={getRooms().filter((r) => r.id !== room.id)}
    />
  )
}
