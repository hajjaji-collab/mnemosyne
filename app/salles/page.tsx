import type { Metadata } from 'next'
import Link from 'next/link'
import { RoomPortal } from '@/components/RoomPortal'
import { getRoomCounts, getRooms } from '@/lib/museum/catalogue'

export const metadata: Metadata = {
  title: 'Les salles',
  description: 'Les six salles du musée, chacune avec son ambiance, de la serre à la chambre des merveilles.',
}

export default function RoomsIndex() {
  const rooms = getRooms()
  const counts = getRoomCounts()
  return (
    <div className="grid gap-8">
      <nav aria-label="Fil d'Ariane" className="text-sm">
        <Link href="/">Hall</Link> › <span aria-current="page">Salles</span>
      </nav>
      <header className="grid gap-3">
        <p className="eyebrow">Six salles · 2006–2046</p>
        <h1 className="text-4xl sm:text-5xl">Les salles du musée</h1>
        <p className="max-w-2xl text-lg">
          Chaque salle a son ambiance : une serre, un pavillon ouvert aux vents, un observatoire, un cabinet
          de machines, une agora et une chambre des merveilles. Choisissez une porte.
        </p>
      </header>
      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {rooms.map((room) => (
          <li key={room.id}>
            <RoomPortal room={room} count={counts[room.id] ?? 0} headingLevel="h2" />
          </li>
        ))}
      </ul>
    </div>
  )
}
