import Link from 'next/link'
import { CopilotForm } from '@/components/copilot/CopilotForm'
import { flags } from '@/lib/flags'
import { getRooms } from '@/lib/museum/catalogue'

export const metadata = { title: 'Mnémo, votre copilote de visite' }

export default function Page() {
  const rooms = getRooms().map((r) => ({ id: r.id, name: r.name }))
  return (
    <div className="grid gap-8">
      <header className="prose-museum">
        <p className="!mb-2 font-bold uppercase tracking-widest text-muted">Copilote</p>
        <h1 className="mb-3 text-4xl">Mnémo prépare votre visite</h1>
        <p className="text-lg">
          Dites-moi combien de temps vous avez et ce qui vous intéresse : je vous propose un parcours dans la
          collection. Vous pouvez aussi me poser une question sur un souvenir.
        </p>
        <p>
          Je ne réponds qu&apos;aux questions sur le musée. Ne partagez pas d&apos;informations personnelles.{' '}
          <Link href="/copilote/comment-ca-marche">Comment ça marche ?</Link>
        </p>
      </header>
      {flags.copilot ? (
        <CopilotForm rooms={rooms} roomNames={Object.fromEntries(rooms.map((r) => [r.id, r.name]))} />
      ) : (
        <p>Le copilote est fermé pour le moment. Essayez une <Link href="/visites">visite guidée</Link>.</p>
      )}
    </div>
  )
}
