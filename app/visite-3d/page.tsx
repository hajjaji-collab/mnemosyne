import Link from 'next/link'
import { VisitLauncher } from '@/components/lobby3d/VisitLauncher'
import type { LobbyDoor } from '@/components/lobby3d/types'
import { flags } from '@/lib/flags'
import { anomalyAt } from '@/lib/museum/catalogue'
import { getVisitRooms } from '@/lib/museum/visit'

export const metadata = {
  title: 'Visite 3D',
  description: 'Entrez dans le hall, poussez une porte et parcourez chaque salle en 3D, œuvre par œuvre, dans l’ordre du temps.',
}

const KIND = { fait: 'Fait réel', futur: 'Souvenir du futur' } as const

/**
 * The 3D visit. Server-rendered: the intro, the controls and the full route as a list (works without JS,
 * on a phone, and with a screen reader). On a capable computer, VisitLauncher adds the 3D experience.
 */
export default function Page() {
  const rooms = getVisitRooms()
  const total = rooms.reduce((n, r) => n + r.works.length, 0)

  // The hidden Salle 7 door comes from the anomaly registry, never from rooms.yml (see S15).
  const salle7 = flags.anomalies ? anomalyAt('floor-plan') : undefined
  const hiddenDoor: LobbyDoor | undefined = salle7?.href
    ? { id: salle7.id, name: salle7.label ?? 'Porte', tagline: '', colour: '#8a8f9e', href: salle7.href, count: 0, slugs: [], kind: 'hidden' }
    : undefined

  return (
    <div className="grid gap-12">
      <header className="grid gap-4">
        <p className="eyebrow">Visite immersive</p>
        <h1 className="text-4xl sm:text-6xl">La visite en 3D</h1>
        <p className="max-w-3xl text-lg">
          Entrez dans le grand hall, poussez une porte et parcourez chaque salle comme si vous y étiez.
          Au-dessus de chaque porte, les années que la salle couvre. À l&apos;intérieur, les {total} souvenirs sont accrochés
          dans l&apos;ordre du temps : du plus ancien, à gauche en entrant, au plus récent, à droite.
        </p>
      </header>

      {flags.immersive && (
        <section aria-labelledby="titre-visite" className="grid gap-4">
          <h2 id="titre-visite" className="sr-only">
            La visite
          </h2>
          <VisitLauncher rooms={rooms} hiddenDoor={hiddenDoor} />
          <noscript>
            <p className="visit3d-note">
              La visite 3D a besoin de JavaScript. Le parcours complet est disponible ci-dessous, en liste.
            </p>
          </noscript>
        </section>
      )}

      <section aria-labelledby="titre-commandes" className="panel grid gap-4 p-6 md:p-8">
        <h2 id="titre-commandes" className="text-2xl">
          Comment se déplacer
        </h2>
        <div className="grid gap-6 md:grid-cols-2">
          <div>
            <h3 className="text-xl">À la souris</h3>
            <ul className="visit3d-keys">
              <li>Glissez dans l&apos;image pour tourner sur vous-même.</li>
              <li>Cliquez une porte pour entrer dans sa salle.</li>
              <li>Cliquez un tableau pour afficher sa fiche courte à côté.</li>
              <li>Retournez-vous : la porte lumineuse « Sortie » ramène au hall.</li>
            </ul>
          </div>
          <div>
            <h3 className="text-xl">Au clavier</h3>
            <ul className="visit3d-keys">
              <li>
                <kbd>Tab</kbd> pour aller d&apos;un bouton à l&apos;autre, puis <kbd>←</kbd> <kbd>→</kbd> pour passer
                d&apos;une porte ou d&apos;une œuvre à la suivante.
              </li>
              <li>
                <kbd>Entrée</kbd> pour ouvrir la porte ou l&apos;œuvre choisie.
              </li>
              <li>
                <kbd>Échap</kbd> pour fermer une fiche, puis pour sortir de la salle.
              </li>
              <li>Le bouton « Retour au hall » est toujours en haut, et le bouton « Précédent » du navigateur marche aussi.</li>
            </ul>
          </div>
          <div className="md:col-span-2">
            <h3 className="text-xl">En première personne, comme dans un jeu</h3>
            <ul className="visit3d-keys">
              <li>Une fois dans la visite, appuyez sur « Jouer en première personne ». Un viseur apparaît au centre.</li>
              <li>
                La souris tourne la tête. <kbd>Z</kbd> <kbd>S</kbd> (ou <kbd>W</kbd> <kbd>S</kbd>, ou <kbd>↑</kbd>{' '}
                <kbd>↓</kbd>) pour avancer et reculer, <kbd>Q</kbd> <kbd>D</kbd> pour un pas de côté, <kbd>←</kbd>{' '}
                <kbd>→</kbd> pour tourner.
              </li>
              <li>Avancez dans une porte pour entrer dans sa salle ; visez un tableau et cliquez pour lire sa fiche.</li>
              <li>
                Repassez la porte « Sortie » pour revenir au hall. <kbd>Échap</kbd> quitte ce mode.
              </li>
            </ul>
          </div>
        </div>
        <p className="m-0 text-sm text-muted">
          Les mouvements de caméra sont coupés si vous avez demandé moins d&apos;animations (dans les{' '}
          <strong>Réglages</strong> du site ou de votre système). Avec « Mémoire stable », toutes les images restent nettes.
        </p>
      </section>

      <section aria-labelledby="titre-parcours" className="grid gap-6">
        <div className="grid gap-2">
          <h2 id="titre-parcours" className="text-3xl">
            Le parcours en liste
          </h2>
          <p className="max-w-3xl text-muted">
            Les mêmes salles et les mêmes œuvres, dans le même ordre, sans 3D. Pratique sur téléphone, au clavier ou avec un
            lecteur d&apos;écran.
          </p>
        </div>
        <ol className="grid gap-6 lg:grid-cols-2">
          {rooms.map((room) => (
            <li key={room.id} className="visit3d-route panel grid gap-3 p-5" style={{ borderLeftColor: room.colour }}>
              <h3 className="text-2xl">
                <span className="numeral mr-2" aria-hidden="true">
                  {room.numeral}
                </span>
                <span className="sr-only">Salle {room.numeral} : </span>
                {room.name}
              </h3>
              <p className="meta m-0 text-muted">
                {room.vibe} · {room.works.length} souvenirs, {room.spanPhrase}
              </p>
              <ol className="visit3d-works">
                {room.works.map((w) => (
                  <li key={w.slug}>
                    <span className="visit3d-year">{w.year}</span>{' '}
                    <Link href={w.href}>{w.title}</Link>{' '}
                    <span className="text-sm text-muted">· {KIND[w.kind]}</span>
                  </li>
                ))}
              </ol>
              <p className="m-0">
                <Link href={`/salles/${room.id}`}>Entrer dans la salle {room.name}</Link>
              </p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  )
}
