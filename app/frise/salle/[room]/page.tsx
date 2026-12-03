import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Timeline } from '@/components/Timeline'
import { getRoom, getRooms, getTimeline } from '@/lib/museum/catalogue'
import { layoutTimeline } from '@/lib/museum/timeline'

// Target of the "/frise?room=…" rewrite (next.config.ts). Statically generated.
export function generateStaticParams() {
  return getRooms().map((r) => ({ room: r.id }))
}

export async function generateMetadata({ params }: PageProps<'/frise/salle/[room]'>): Promise<Metadata> {
  const room = getRoom((await params).room)
  return room ? { title: `La frise : ${room.name}`, alternates: { canonical: '/frise' } } : {}
}

export default async function Page({ params }: PageProps<'/frise/salle/[room]'>) {
  const room = getRoom((await params).room)
  if (!room) notFound()
  return <Timeline layout={layoutTimeline(getTimeline({ room: room.id }))} rooms={getRooms()} room={room} />
}
