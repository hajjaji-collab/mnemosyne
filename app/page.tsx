import Link from 'next/link'
import { getExhibits, getRooms } from '@/lib/museum/catalogue'

// S0 hall: intro + plain room list. S1 replaces the list with the SVG floor plan.
export default function Hall() {
  const rooms = getRooms()
  const exhibits = getExhibits()

  return (
    <div className="grid gap-10">
      <section aria-labelledby="titre-hall" className="prose-museum">
        <h1 id="titre-hall" className="mb-4 text-4xl">
          Bienvenue à MNÉMOSYNE
        </h1>
        <p className="text-lg">
          Je reviens de 2046. J&apos;ai vu ce que l&apos;humanité a réussi entre 2006 et 2046, et j&apos;ai
          voulu le garder dans un musée. Mais mes souvenirs du futur commencent déjà à s&apos;effacer.
          Aidez-moi à les garder vivants : lisez-les, écoutez-les, visitez-les.
        </p>
      </section>

      <section id="salles" aria-labelledby="titre-salles">
        <h2 id="titre-salles" className="mb-4 text-2xl">
          Les salles
        </h2>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {rooms.map((room) => (
            <li key={room.id} className="rounded-lg border border-line bg-panel p-4">
              <h3 className="text-lg">
                <Link href={`/salles/${room.id}`}>{room.name}</Link>
              </h3>
              <p className="text-muted">{room.tagline}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="titre-oeuvres">
        <h2 id="titre-oeuvres" className="mb-4 text-2xl">
          Quelques souvenirs
        </h2>
        <ul className="list-disc pl-6">
          {exhibits.map((e) => (
            <li key={e.slug}>
              <Link href={`/oeuvres/${e.slug}`}>{e.title}</Link> ({e.year})
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
