import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getExhibit, getExhibits, getRoom } from '@/lib/museum/catalogue'
import { toBlocks } from '@/lib/museum/markdown'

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

  return (
    <article className="grid gap-6">
      <nav aria-label="Fil d'Ariane" className="text-sm">
        <Link href="/">Hall</Link>
        {room && (
          <>
            {' › '}
            <Link href={`/salles/${room.id}`}>{room.name}</Link>
          </>
        )}
      </nav>

      <figure className="m-0">
        <Image
          src={exhibit.image}
          alt={exhibit.alt}
          width={1200}
          height={750}
          priority
          sizes="(min-width: 1152px) 1120px, 100vw"
          className="h-auto w-full rounded-lg"
        />
      </figure>

      <header className="grid gap-2">
        <h1 className="text-3xl sm:text-4xl">{exhibit.title}</h1>
        <p className="text-lg text-muted">
          {exhibit.year} · {exhibit.who}
        </p>
        <p>
          <KindBadge kind={exhibit.kind} />
        </p>
      </header>

      <section aria-labelledby="en-bref" className="prose-museum rounded-lg border border-line bg-panel p-4">
        <h2 id="en-bref" className="!mt-0 text-xl">
          En bref
        </h2>
        <p className="!mb-0 text-lg">{exhibit.falc}</p>
      </section>

      <div className="prose-museum">
        {toBlocks(exhibit.body).map((block, i) =>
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

      <p className="text-sm text-muted">Crédit image : {exhibit.credit}</p>
    </article>
  )
}

function KindBadge({ kind }: { kind: 'fait' | 'futur' }) {
  const fait = kind === 'fait'
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border-2 px-3 py-0.5 text-sm font-bold ${
        fait ? 'border-fait text-fait' : 'border-futur text-futur'
      }`}
    >
      <span aria-hidden="true">{fait ? '✔' : '✧'}</span>
      {fait ? 'Fait réel' : 'Souvenir du futur'}
    </span>
  )
}
