import Link from 'next/link'
import { NotFoundTracker } from '@/components/anomalies/NotFoundTracker'

export const metadata = { title: 'Salle introuvable' }

/** In-lore 404: the narrator's memory has a hole here. */
export default function NotFound() {
  return (
    <div className="prose-museum grid gap-4">
      <p className="font-bold uppercase tracking-widest text-muted">Erreur 404</p>
      <h1 className="text-4xl">La Salle 7 n&apos;existe pas… ou si&nbsp;?</h1>
      <p className="text-lg">
        Vous êtes arrivé·e dans un couloir que ma mémoire n&apos;arrive pas à reconstituer. En 2046, il y avait
        peut-être une porte ici. Aujourd&apos;hui, il n&apos;y a que du silence et un peu de poussière de sablier.
      </p>
      <p>Cette page est introuvable. Voici des chemins qui existent, eux :</p>
      <ul className="list-disc pl-6">
        <li>
          <Link href="/">Retourner au Hall</Link>
        </li>
        <li>
          <Link href="/frise">Parcourir la frise 2006–2046</Link>
        </li>
        <li>
          <Link href="/visites">Suivre une visite guidée</Link>
        </li>
      </ul>
      <NotFoundTracker />
    </div>
  )
}
