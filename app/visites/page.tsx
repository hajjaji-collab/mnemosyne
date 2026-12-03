import Link from 'next/link'
import { TourResume } from '@/components/TourResume'
import { getTours } from '@/lib/museum/catalogue'
import { stepHref } from '@/lib/museum/tours'

export const metadata = { title: 'Visites guidées' }

export default function Page() {
  const tours = getTours()
  return (
    <div className="grid gap-6">
      <header className="prose-museum">
        <h1 className="mb-2 text-4xl">Visites guidées</h1>
        <p className="text-lg">
          Laissez-vous guider, étape par étape. Chaque souvenir que vous traversez avec moi redevient net.
        </p>
      </header>

      <TourResume titles={Object.fromEntries(tours.map((t) => [t.id, t.title]))} />

      <ul className="grid gap-4 md:grid-cols-3">
        {tours.map((t) => (
          <li key={t.id} className="card relative flex flex-col gap-2 rounded-lg border border-line bg-panel p-5">
            <h2 className="text-2xl">
              <Link href={stepHref(t.id, 1)} className="card-link">
                {t.title}
              </Link>
            </h2>
            <p className="text-muted">
              Environ {t.minutes} min · {t.steps.length} étapes
            </p>
            <p>{t.intro}</p>
            <p className="mt-auto font-bold" aria-hidden="true">
              Commencer →
            </p>
          </li>
        ))}
      </ul>
    </div>
  )
}
