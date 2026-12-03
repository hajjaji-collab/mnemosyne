import Link from 'next/link'
import { ExhibitionSlot } from '@/components/ExhibitionSlot'
import { FloorPlan } from '@/components/FloorPlan'
import { LobbySwitch } from '@/components/lobby3d/LobbySwitch'
import type { LobbyDoor } from '@/components/lobby3d/types'
import { flags } from '@/lib/flags'
import { anomalyAt, getExhibits, getRoomCounts, getRooms } from '@/lib/museum/catalogue'

export default function Hall() {
  const rooms = getRooms()
  const counts = getRoomCounts()
  const salle7 = anomalyAt('floor-plan')
  const door = salle7?.href ? { id: salle7.id, label: salle7.label ?? 'Porte', href: salle7.href } : undefined

  // Plain props for the 3D lobby: six room doors, then the hidden one from the anomaly registry.
  const lobbyDoors: LobbyDoor[] = rooms.map((room) => ({
    id: room.id,
    name: room.name,
    tagline: room.tagline,
    colour: room.colour,
    href: `/salles/${room.id}`,
    count: counts[room.id] ?? 0,
    slugs: getExhibits({ room: room.id }).map((e) => e.slug),
    kind: 'room',
  }))
  if (door && flags.anomalies) {
    lobbyDoors.push({ id: door.id, name: door.label, tagline: '', colour: '#8a8f9e', href: door.href, count: 0, slugs: [], kind: 'hidden' })
  }
  const plan = (
    <nav aria-label="Plan du musée" className="mx-auto w-full max-w-3xl">
      <FloorPlan rooms={rooms} counts={counts} door={door} />
    </nav>
  )

  return (
    <div className="grid gap-12">
      <section aria-labelledby="titre-hall" className="prose-museum">
        <p className="!mb-2 font-bold uppercase tracking-widest text-muted">Retour de 2046</p>
        <h1 id="titre-hall" className="mb-4 text-4xl sm:text-5xl">
          Bienvenue à MNÉMOSYNE
        </h1>
        <p className="text-lg">
          Je reviens de 2046. J&apos;ai vu ce que l&apos;humanité a réussi entre 2006 et 2046, et j&apos;ai
          voulu le garder dans un musée. Mais mes souvenirs du futur commencent déjà à s&apos;effacer.
        </p>
        <p className="text-lg">
          Aidez-moi à les garder vivants : lisez-les, écoutez-les, visitez-les. Chaque souvenir lu
          retrouve ses couleurs.
        </p>
      </section>

      <section id="salles" aria-labelledby="titre-salles" className="grid scroll-mt-4 gap-4">
        <h2 id="titre-salles" className="text-3xl">
          Le plan du musée
        </h2>
        <p className="text-muted">Six salles, de 2006 à 2046. Choisissez une porte.</p>
        {flags.immersive ? <LobbySwitch doors={lobbyDoors}>{plan}</LobbySwitch> : plan}
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-label="Les salles en liste">
          {rooms.map((room) => (
            <li key={room.id} className="rounded-lg border border-line border-l-8 bg-panel p-4" style={{ borderLeftColor: room.colour }}>
              <h3 className="text-lg">
                <Link href={`/salles/${room.id}`}>
                  <span className="sr-only">Salle {room.order} : </span>
                  {room.name}
                </Link>
              </h3>
              <p className="text-muted">{room.tagline}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="titre-expo" className="grid gap-4 rounded-lg border-2 border-line bg-panel p-6">
        <h2 id="titre-expo" className="text-2xl">
          Exposition éphémère
        </h2>
        <p>Toutes les deux heures, une nouvelle exposition s&apos;ouvre et une autre s&apos;efface.</p>
        <ExhibitionSlot />
        <p>
          <Link href="/expositions">Voir le programme de la journée</Link>
        </p>
      </section>

      <section aria-labelledby="titre-entrees" className="grid gap-4">
        <h2 id="titre-entrees" className="sr-only">
          Autres façons de visiter
        </h2>
        <ul className="grid gap-6 md:grid-cols-2">
          <li className="card relative rounded-lg bg-night p-6 text-white">
            <p className="mb-1 text-3xl" aria-hidden="true">
              ⧗
            </p>
            <h3 className="mb-2 text-2xl">
              <Link href="/visites" className="card-link text-white">
                Les visites guidées
              </Link>
            </h3>
            <p>Laissez-vous guider, de l&apos;express en 5 minutes aux héros anonymes.</p>
          </li>
          <li className="card relative rounded-lg bg-sun p-6 text-sun-ink">
            <p className="mb-1 text-3xl" aria-hidden="true">
              ⟶
            </p>
            <h3 className="mb-2 text-2xl">
              <Link href="/frise" className="card-link text-sun-ink">
                La frise 2006–2046
              </Link>
            </h3>
            <p>Quarante ans d&apos;un coup d&apos;œil, avant et après aujourd&apos;hui.</p>
          </li>
        </ul>
      </section>

      <section aria-labelledby="titre-copilote" className="prose-museum rounded-lg border border-line bg-panel p-6">
        <h2 id="titre-copilote" className="!mt-0 text-2xl">
          Mnémo prépare votre visite
        </h2>
        <p>
          Dites-moi combien de temps vous avez et ce qui vous intéresse : je vous propose un parcours
          dans la collection et je réponds à vos questions sur les souvenirs exposés. Rien d&apos;autre,
          et sans garder de trace de vous.
        </p>
        <p className="!mb-0">
          <Link href="/copilote">Préparer ma visite avec Mnémo</Link>
        </p>
      </section>
    </div>
  )
}
