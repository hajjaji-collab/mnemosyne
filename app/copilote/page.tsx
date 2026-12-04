import Link from 'next/link'
import { CopilotForm } from '@/components/copilot/CopilotForm'
import { EXAMPLE_QUERIES } from '@/lib/ai/examples'
import { flags } from '@/lib/flags'
import { getRooms } from '@/lib/museum/catalogue'

export const metadata = { title: 'Mnémo, votre copilote de visite' }

export default function Page() {
  const rooms = getRooms().map((r) => ({ id: r.id, name: r.name }))
  return (
    <div className="grid gap-8">
      <header className="prose-museum">
        <p className="eyebrow">Le copilote</p>
        <h1 className="mb-3 text-4xl">Mnémo prépare votre visite</h1>
        <p className="text-lg">
          Dites-moi combien de temps vous avez et ce qui vous intéresse : je vous propose un parcours dans la
          collection. Vous pouvez aussi me poser une question sur un souvenir exposé.
        </p>
        <ul id="copilote-perimetre" className="copilot-promises">
          <li>
            <strong>Je ne parle que du musée.</strong> Pour le reste, je vous le dis.
          </li>
          <li>
            <strong>Je vous dis quand je doute</strong> : chaque réponse indique sa fiabilité et ses limites.
          </li>
          <li>
            <strong>Sans IA, je marche quand même</strong> : si l&apos;IA ne répond pas, un parcours est calculé à
            partir de la collection.
          </li>
          <li>
            <strong>Au plus un appel à l&apos;IA par question</strong>, sans cookie ni identifiant.
          </li>
        </ul>
        <p>
          <Link href="/copilote/comment-ca-marche">Comment marche notre copilote ?</Link> Modèle utilisé, données
          envoyées, limites connues.
        </p>
      </header>
      {flags.copilot ? (
        <CopilotForm
          rooms={rooms}
          roomNames={Object.fromEntries(rooms.map((r) => [r.id, r.name]))}
          examples={EXAMPLE_QUERIES}
        />
      ) : (
        <p>
          Le copilote est fermé pour le moment. Essayez une <Link href="/visites">visite guidée</Link>.
        </p>
      )}
    </div>
  )
}
