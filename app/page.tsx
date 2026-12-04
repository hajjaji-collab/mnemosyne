import Link from 'next/link'
import { ExhibitionSlot } from '@/components/ExhibitionSlot'
import { FloorPlan } from '@/components/FloorPlan'
import { LobbySwitch } from '@/components/lobby3d/LobbySwitch'
import { RoomPortal } from '@/components/RoomPortal'
import type { LobbyDoor } from '@/components/lobby3d/types'
import { flags } from '@/lib/flags'
import { anomalyAt, getExhibits, getRoomCounts, getRooms } from '@/lib/museum/catalogue'
import { spanLabel, spanPhrase, yearSpan } from '@/lib/museum/visit'

export default function Hall() {
  const rooms = getRooms()
  const counts = getRoomCounts()
  const exhibits = getExhibits()
  const total = exhibits.length
  const facts = exhibits.filter((e) => e.kind === 'fait').length
  const salle7 = anomalyAt('floor-plan')
  const door = salle7?.href ? { id: salle7.id, label: salle7.label ?? 'Porte', href: salle7.href } : undefined

  // Plain props for the 3D lobby: six room doors, then the hidden one from the anomaly registry.
  const lobbyDoors: LobbyDoor[] = rooms.map((room) => {
    const roomExhibits = getExhibits({ room: room.id })
    const span = yearSpan(roomExhibits)
    return {
      id: room.id,
      name: room.name,
      tagline: room.tagline,
      colour: room.colour,
      href: `/salles/${room.id}`,
      count: counts[room.id] ?? 0,
      slugs: roomExhibits.map((e) => e.slug),
      kind: 'room',
      span: spanLabel(span),
      spanPhrase: spanPhrase(span),
    }
  })
  if (door && flags.anomalies) {
    lobbyDoors.push({ id: door.id, name: door.label, tagline: '', colour: '#8a8f9e', href: door.href, count: 0, slugs: [], kind: 'hidden' })
  }
  const plan = (
    <nav aria-label="Plan du musée" className="mx-auto w-full max-w-3xl">
      <FloorPlan rooms={rooms} counts={counts} door={door} />
    </nav>
  )

  return (
    <div className="grid gap-16">
      <section aria-labelledby="titre-hall" className="hall-hero">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 lg:grid-cols-[1.4fr_1fr] lg:items-end">
          <div className="grid gap-5">
            <p className="eyebrow">Retour de 2046 · Grand hall</p>
            <h1 id="titre-hall" className="hall-title">
              Bienvenue à <span className="whitespace-nowrap">MNÉMOSYNE</span>,{' '}
              <em>le musée des souvenirs</em> <span className="holo-text">du futur</span>
            </h1>
            <div className="ornament max-w-md" aria-hidden="true">
              <span />
            </div>
            <p className="max-w-2xl text-lg">
              Je reviens de 2046. J&apos;ai vu ce que l&apos;humanité a réussi entre 2006 et 2046, et j&apos;ai
              voulu le garder dans un musée. Mais mes souvenirs du futur commencent déjà à s&apos;effacer.
            </p>
            <p className="max-w-2xl text-lg">
              Aidez-moi à les garder vivants : lisez-les, écoutez-les, visitez-les. Chaque souvenir lu
              retrouve ses couleurs.
            </p>
            <p className="flex flex-wrap gap-3">
              <Link href="/visites/express/1" className="btn">
                <span aria-hidden="true">▶</span> Visite express, 5 min
              </Link>
              <Link href="#salles" className="btn btn-ghost">
                Entrer dans le hall
              </Link>
            </p>
          </div>
          <aside aria-label="Le musée en chiffres" className="panel grid gap-4 p-6">
            <p className="eyebrow">Le musée en chiffres</p>
            <dl className="grid grid-cols-2 gap-4">
              <div>
                <dt className="text-sm text-muted">Salles</dt>
                <dd className="numeral m-0 text-4xl">{rooms.length}</dd>
              </div>
              <div>
                <dt className="text-sm text-muted">Souvenirs</dt>
                <dd className="numeral m-0 text-4xl">{total}</dd>
              </div>
              <div>
                <dt className="text-sm text-muted">Faits réels</dt>
                <dd className="numeral m-0 text-4xl">{facts}</dd>
              </div>
              <div>
                <dt className="text-sm text-muted">Souvenirs du futur</dt>
                <dd className="numeral m-0 text-4xl">{total - facts}</dd>
              </div>
            </dl>
            <p className="meta m-0 text-sm text-muted">2006 → aujourd&apos;hui → 2046</p>
          </aside>
        </div>
      </section>

      <section id="salles" aria-labelledby="titre-salles" className="grid scroll-mt-4 gap-6">
        <div className="grid gap-2">
          <p className="eyebrow">Le plan</p>
          <h2 id="titre-salles" className="text-4xl">
            Le hall et ses six portes
          </h2>
          <p className="max-w-2xl text-muted">
            Six salles, de 2006 à 2046, chacune avec son ambiance. Tournez dans le hall, ou choisissez une porte.
          </p>
        </div>
        {flags.immersive ? <LobbySwitch doors={lobbyDoors}>{plan}</LobbySwitch> : plan}
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-label="Les salles en liste">
          {rooms.map((room) => (
            <li key={room.id}>
              <RoomPortal room={room} count={counts[room.id] ?? 0} />
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="titre-expo" className="poster grid gap-4">
        <p className="eyebrow !text-[#b2ab9f]">À l&apos;affiche en ce moment</p>
        <h2 id="titre-expo" className="text-3xl">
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
        <ul className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          <li className="card panel relative grid gap-2 p-6">
            <p className="numeral m-0 text-4xl text-brass" aria-hidden="true">
              ◈
            </p>
            <h3 className="text-2xl">
              <Link href="/visite-3d" className="card-link">
                La visite en 3D
              </Link>
            </h3>
            <p className="m-0 text-muted">Poussez les portes et marchez de salle en salle, œuvre par œuvre.</p>
          </li>
          <li className="card panel relative grid gap-2 p-6">
            <p className="numeral m-0 text-4xl text-brass" aria-hidden="true">
              ⧗
            </p>
            <h3 className="text-2xl">
              <Link href="/visites" className="card-link">
                Les visites guidées
              </Link>
            </h3>
            <p className="m-0 text-muted">De l&apos;express en 5 minutes aux héros anonymes.</p>
          </li>
          <li className="card panel relative grid gap-2 p-6">
            <p className="numeral m-0 text-4xl text-brass" aria-hidden="true">
              ⟶
            </p>
            <h3 className="text-2xl">
              <Link href="/frise" className="card-link">
                La frise 2006–2046
              </Link>
            </h3>
            <p className="m-0 text-muted">Quarante ans d&apos;un coup d&apos;œil, avant et après aujourd&apos;hui.</p>
          </li>
          <li className="card panel relative grid gap-2 p-6">
            <p className="numeral m-0 text-4xl text-brass" aria-hidden="true">
              ✎
            </p>
            <h3 className="text-2xl">
              <Link href="/souvenirs" className="card-link">
                Le livre d&apos;or
              </Link>
            </h3>
            <p className="m-0 text-muted">Déposez à votre tour un souvenir du futur.</p>
          </li>
        </ul>
      </section>

      <section aria-labelledby="titre-copilote" className="panel grid gap-4 p-6 md:grid-cols-[1fr_auto] md:items-center md:p-8">
        <div className="prose-museum">
          <p className="eyebrow">Le copilote</p>
          <h2 id="titre-copilote" className="!mt-1 text-3xl">
            Mnémo prépare votre visite
          </h2>
          <p>
            Dites-moi combien de temps vous avez et ce qui vous intéresse : je vous propose un parcours
            dans la collection et je réponds à vos questions sur les souvenirs exposés. Rien d&apos;autre,
            et sans garder de trace de vous.
          </p>
          <p className="!mb-0 text-muted">
            Chaque réponse dit si elle vient de l&apos;IA, à quel point elle est fiable et quelles sont ses
            limites. Si l&apos;IA ne répond pas, le parcours est calculé sans elle.
          </p>
        </div>
        <p className="m-0 grid gap-3 justify-items-start">
          <Link href="/copilote" className="btn">
            Préparer ma visite avec Mnémo
          </Link>
          <Link href="/copilote/comment-ca-marche">Comment marche notre copilote ?</Link>
        </p>
      </section>
    </div>
  )
}
