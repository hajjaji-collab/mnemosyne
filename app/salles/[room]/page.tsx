import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { RoomView } from '@/components/RoomView'
import { getExhibits, getRoom, getRooms } from '@/lib/museum/catalogue'

// "?kind=fait|futur" is rewritten to /salles/[room]/filtre/[kind] in next.config.ts,
// so every filtered view is a static page that works without JS.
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
  return (
    <RoomView
      room={room}
      kind="tous"
      exhibits={getExhibits({ room: room.id })}
      otherRooms={getRooms().filter((r) => r.id !== room.id)}
    />
  )
}
