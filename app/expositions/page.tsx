import Link from 'next/link'
import { ExhibitionSlot } from '@/components/ExhibitionSlot'
import { getEphemeral, getExhibit } from '@/lib/museum/catalogue'
import { formatHour } from '@/lib/museum/schedule'

export const metadata = { title: 'Expositions éphémères' }

export default function Page() {
  const schedule = [...getEphemeral()].sort((a, b) => a.from.localeCompare(b.from))
  return (
    <div className="grid gap-10">
      <header className="prose-museum">
        <h1 className="mb-2 text-4xl">Expositions éphémères</h1>
        <p className="text-lg">
          Douze expositions se relaient chaque jour, deux heures chacune, à l&apos;heure de Paris. Quelle que soit
          l&apos;heure de votre visite, une exposition vous attend.
        </p>
      </header>

      <section aria-labelledby="titre-maintenant" className="grid gap-4 rounded-lg border-2 border-sun bg-panel p-6">
        <h2 id="titre-maintenant" className="sr-only">
          L&apos;exposition du moment
        </h2>
        <ExhibitionSlot />
      </section>

      <section aria-labelledby="titre-programme" className="grid gap-4">
        <h2 id="titre-programme" className="text-3xl">
          Le programme de la journée
        </h2>
        <ol className="grid gap-4 md:grid-cols-2">
          {schedule.map((e) => (
            <li key={e.id} className="grid gap-2 rounded-lg border border-line p-4">
              <p className="font-bold text-muted">
                <time dateTime={e.from}>{formatHour(e.from)}</time> – <time dateTime={e.to}>{formatHour(e.to)}</time>
              </p>
              <h3 className="text-xl">{e.title}</h3>
              <p>{e.pitch}</p>
              <ul className="flex flex-wrap gap-x-4 gap-y-1">
                {e.exhibits.map((slug) => (
                  <li key={slug}>
                    <Link href={`/oeuvres/${slug}`}>{getExhibit(slug)?.title ?? slug}</Link>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </section>
    </div>
  )
}
