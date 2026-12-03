import Image from 'next/image'
import Link from 'next/link'
import { anomalyOn, hasImage, type Exhibit } from '@/lib/museum/catalogue'
import { KindBadge } from './KindBadge'
import { Restoring } from './Restoring'

/** A framed work with its cartel. The title link covers the whole card (one tab stop). */
export function ExhibitCard({ exhibit, headingLevel = 'h2' }: { exhibit: Exhibit; headingLevel?: 'h2' | 'h3' }) {
  const Heading = headingLevel
  return (
    <article className="card exhibit-card relative flex h-full flex-col gap-3">
      <div className="frame">
        <div className="frame-mat">
          {hasImage(exhibit) ? (
            <Image
              src={exhibit.image}
              alt={exhibit.alt}
              width={1200}
              height={750}
              sizes="(min-width: 1024px) 340px, (min-width: 640px) 50vw, 100vw"
              className="aspect-[8/5] h-auto w-full object-cover"
            />
          ) : (
            <Restoring alt={exhibit.alt} />
          )}
        </div>
      </div>
      <div className="cartel flex flex-1 flex-col gap-1.5">
        <p className="eyebrow">
          <span className="sr-only">Année : </span>
          <span data-anomaly={anomalyOn(exhibit, 'exhibit-year')?.id}>{exhibit.year}</span>
        </p>
        <Heading className="text-xl">
          <Link href={`/oeuvres/${exhibit.slug}`} className="card-link text-ink no-underline hover:underline">
            {exhibit.title}
          </Link>
        </Heading>
        <p className="text-sm text-muted">{exhibit.who}</p>
        <p className="mt-auto pt-1">
          <KindBadge kind={exhibit.kind} size="sm" />
        </p>
      </div>
    </article>
  )
}
