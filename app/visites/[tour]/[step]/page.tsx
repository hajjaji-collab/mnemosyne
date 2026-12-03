import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { KindBadge } from '@/components/KindBadge'
import { ListenButton } from '@/components/ListenButton'
import { MemoryFrame } from '@/components/MemoryFrame'
import { TourTracker } from '@/components/TourTracker'
import { allTourSteps, getTourStep } from '@/lib/museum/tours'

export function generateStaticParams() {
  return allTourSteps()
}

export async function generateMetadata({ params }: PageProps<'/visites/[tour]/[step]'>): Promise<Metadata> {
  const { tour, step } = await params
  const view = getTourStep(tour, Number(step))
  return view ? { title: `${view.tour.title}, étape ${view.step} sur ${view.total}` } : {}
}

export default async function TourStepPage({ params }: PageProps<'/visites/[tour]/[step]'>) {
  const { tour, step } = await params
  const view = getTourStep(tour, Number(step))
  if (!view) notFound()
  const { exhibit } = view
  const last = view.step === view.total

  return (
    <div className="grid gap-6">
      <nav aria-label="Fil d'Ariane" className="text-sm">
        <Link href="/visites">Visites guidées</Link> › <span aria-current="page">{view.tour.title}</span>
      </nav>

      <header className="grid gap-2">
        <p className="font-bold text-muted">
          Étape {view.step} / {view.total}
        </p>
        <progress
          className="h-2 w-full max-w-md accent-[var(--link)]"
          max={view.total}
          value={view.step}
          aria-label={`Progression : étape ${view.step} sur ${view.total}`}
        />
        <h1 className="text-3xl sm:text-4xl">{view.tour.title}</h1>
        {view.step === 1 && <p className="prose-museum text-lg">{view.tour.intro}</p>}
      </header>

      <section aria-labelledby="narration" className="prose-museum rounded-lg border-l-8 border-sun bg-panel p-4">
        <h2 id="narration" className="!mt-0 text-xl">
          Le guide raconte
        </h2>
        <p className="text-lg">{view.narration}</p>
        <ListenButton slug={exhibit.slug} paragraphs={[view.narration]} />
      </section>

      <article aria-labelledby="titre-etape" className="grid gap-4 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:items-start">
        <MemoryFrame slug={exhibit.slug} src={exhibit.image} alt={exhibit.alt} sizes="(min-width: 768px) 440px, 100vw" />
        <div className="grid gap-2">
          <h2 id="titre-etape" className="text-2xl">
            {exhibit.title}
          </h2>
          <p className="text-muted">
            <span className="sr-only">Année : </span>
            {exhibit.year} · {exhibit.who}
          </p>
          <p>
            <KindBadge kind={exhibit.kind} size="sm" />
          </p>
          <p>{exhibit.falc}</p>
          <p>
            <Link href={`/oeuvres/${exhibit.slug}`}>Lire le souvenir en entier</Link>
          </p>
        </div>
      </article>

      <nav aria-label="Étapes de la visite">
        <ul className="flex flex-wrap justify-between gap-3">
          <li>
            {view.prevHref && (
              <Link href={view.prevHref} rel="prev" className="inline-flex min-h-11 items-center rounded-full border-2 border-ink px-4 font-bold no-underline">
                <span aria-hidden="true">←&nbsp;</span>Étape précédente
              </Link>
            )}
          </li>
          <li>
            {view.nextHref ? (
              <Link href={view.nextHref} rel="next" className="inline-flex min-h-11 items-center rounded-full bg-night px-4 font-bold text-white no-underline">
                Étape suivante<span aria-hidden="true">&nbsp;→</span>
              </Link>
            ) : (
              <Link href="/visites" className="inline-flex min-h-11 items-center rounded-full bg-night px-4 font-bold text-white no-underline">
                Terminer la visite<span aria-hidden="true">&nbsp;✓</span>
              </Link>
            )}
          </li>
        </ul>
      </nav>
      {last && (
        <p role="status" className="prose-museum">
          Dernière étape ! Merci d&apos;avoir marché avec moi : ces souvenirs sont de nouveau nets.
        </p>
      )}

      <TourTracker tour={view.tour.id} step={view.step} total={view.total} />
    </div>
  )
}
