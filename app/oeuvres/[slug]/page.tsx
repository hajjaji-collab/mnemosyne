import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { KindBadge } from '@/components/KindBadge'
import { ListenButton } from '@/components/ListenButton'
import { MemoryFrame } from '@/components/MemoryFrame'
import { ReadTracker } from '@/components/ReadTracker'
import { ShareLinks } from '@/components/ShareLinks'
import { ShiftingCaption } from '@/components/anomalies/ShiftingCaption'
import { anomalyOn, getExhibit, getExhibits, getNeighbours, getRoom } from '@/lib/museum/catalogue'
import { toBlocks } from '@/lib/museum/markdown'
import { absoluteUrl } from '@/lib/site'

export function generateStaticParams() {
  return getExhibits().map((e) => ({ slug: e.slug }))
}

export async function generateMetadata({ params }: PageProps<'/oeuvres/[slug]'>): Promise<Metadata> {
  const { slug } = await params
  const exhibit = getExhibit(slug)
  return exhibit ? { title: exhibit.title, description: exhibit.falc } : {}
}

export default async function ExhibitPage({ params }: PageProps<'/oeuvres/[slug]'>) {
  const { slug } = await params
  const exhibit = getExhibit(slug)
  if (!exhibit) notFound()
  const room = getRoom(exhibit.room)
  const { prev, next } = getNeighbours(slug)
  const blocks = toBlocks(exhibit.body)
  const yearAnomaly = anomalyOn(exhibit, 'exhibit-year')
  const captionAnomaly = anomalyOn(exhibit, 'exhibit-caption')
  const creditAnomaly = anomalyOn(exhibit, 'exhibit-credit')
  const caption = captionAnomaly?.variants?.length ? (
    <ShiftingCaption id={captionAnomaly.id} slug={exhibit.slug} variants={captionAnomaly.variants} />
  ) : (
    `Souvenir de ${exhibit.year}${room ? `, salle ${room.name}` : ''}.`
  )
  const spoken = [
    exhibit.title,
    `${exhibit.year}. ${exhibit.who}.`,
    `En bref : ${exhibit.falc}`,
    ...blocks.map((b) => b.text),
  ]

  return (
    <div className="grid gap-8">
      <nav aria-label="Fil d'Ariane" className="text-sm">
        <Link href="/">Hall</Link>
        {room && (
          <>
            {' › '}
            <Link href={`/salles/${room.id}`}>{room.name}</Link>
          </>
        )}
        {' › '}
        <span aria-current="page">{exhibit.title}</span>
      </nav>

      <article className="grid gap-6" aria-labelledby="titre-oeuvre">
        <MemoryFrame slug={exhibit.slug} src={exhibit.image} alt={exhibit.alt} caption={caption} priority />

        <header className="grid gap-2">
          <h1 id="titre-oeuvre" className="text-3xl sm:text-4xl">
            {exhibit.title}
          </h1>
          <p className="text-lg text-muted">
            <span className="sr-only">Année : </span>
            <span data-anomaly={yearAnomaly?.id}>{exhibit.year}</span> · {exhibit.who}
          </p>
          <p className="flex flex-wrap items-center gap-3">
            <KindBadge kind={exhibit.kind} />
            <ListenButton slug={exhibit.slug} paragraphs={spoken} />
          </p>
        </header>

        <section aria-labelledby="en-bref" className="prose-museum rounded-lg border border-line bg-panel p-4">
          <h2 id="en-bref" className="!mt-0 text-xl">
            En bref
          </h2>
          <p className="!mb-0 text-lg">{exhibit.falc}</p>
        </section>

        <div className="prose-museum">
          {blocks.map((block, i) =>
            block.type === 'heading' ? <h2 key={i}>{block.text}</h2> : <p key={i}>{block.text}</p>,
          )}
        </div>

        {exhibit.sources.length > 0 && (
          <section aria-labelledby="sources" className="prose-museum">
            <h2 id="sources">Sources</h2>
            <ul className="list-disc pl-6">
              {exhibit.sources.map((url) => (
                <li key={url}>
                  <a href={url} rel="noopener noreferrer">
                    {url}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}

        <p className="text-sm text-muted">
          Crédit image : <span data-anomaly={creditAnomaly?.id}>{exhibit.credit}</span>
        </p>
        <ReadTracker slug={exhibit.slug} />
      </article>

      {(prev || next) && (
        <nav aria-label={room ? `Autres souvenirs de la salle ${room.name}` : 'Autres souvenirs'}>
          <ul className="grid gap-3 sm:grid-cols-2">
            <li>
              {prev && (
                <Link
                  href={`/oeuvres/${prev.slug}`}
                  rel="prev"
                  className="flex min-h-11 flex-col rounded-lg border border-line bg-panel p-4 no-underline hover:border-ink"
                >
                  <span className="text-sm text-muted">
                    <span aria-hidden="true">← </span>Souvenir précédent
                  </span>
                  <span className="font-bold underline">{prev.title}</span>
                </Link>
              )}
            </li>
            <li>
              {next && (
                <Link
                  href={`/oeuvres/${next.slug}`}
                  rel="next"
                  className="flex min-h-11 flex-col rounded-lg border border-line bg-panel p-4 text-right no-underline hover:border-ink"
                >
                  <span className="text-sm text-muted">
                    Souvenir suivant<span aria-hidden="true"> →</span>
                  </span>
                  <span className="font-bold underline">{next.title}</span>
                </Link>
              )}
            </li>
          </ul>
        </nav>
      )}

      <ShareLinks title={exhibit.title} url={absoluteUrl(`/oeuvres/${exhibit.slug}`)} />
    </div>
  )
}
