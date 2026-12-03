import Image from 'next/image'
import Link from 'next/link'
import { anomalyOn, type Exhibit } from '@/lib/museum/catalogue'
import { KindBadge } from './KindBadge'

/** Card for a grid of exhibits. The title link covers the whole card (one tab stop). */
export function ExhibitCard({ exhibit, headingLevel = 'h2' }: { exhibit: Exhibit; headingLevel?: 'h2' | 'h3' }) {
  const Heading = headingLevel
  return (
    <article className="card relative flex h-full flex-col overflow-hidden rounded-lg border border-line bg-panel">
      <Image
        src={exhibit.image}
        alt={exhibit.alt}
        width={1200}
        height={750}
        sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw"
        className="aspect-[8/5] h-auto w-full object-cover"
      />
      <div className="flex flex-1 flex-col gap-2 p-4">
        <Heading className="text-xl">
          <Link href={`/oeuvres/${exhibit.slug}`} className="card-link">
            {exhibit.title}
          </Link>
        </Heading>
        <p className="text-muted">
          <span className="sr-only">Année : </span>
          <span data-anomaly={anomalyOn(exhibit, 'exhibit-year')?.id}>{exhibit.year}</span>
        </p>
        <p className="mt-auto">
          <KindBadge kind={exhibit.kind} size="sm" />
        </p>
      </div>
    </article>
  )
}
