import { cacheLife, cacheTag } from 'next/cache'
import { getStats } from '@/lib/db/stats'

export const metadata = { title: 'Statistiques de visite' }

const dayFormat = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium', timeZone: 'UTC' })
const n = new Intl.NumberFormat('fr-FR')

/** Cached for a few seconds and part of the HTML, so the tables show without JavaScript. */
async function StatsTables() {
  'use cache'
  cacheLife({ stale: 30, revalidate: 5, expire: 3600 })
  cacheTag('stats')
  let stats: Awaited<ReturnType<typeof getStats>>
  try {
    stats = await getStats(30)
  } catch {
    return <p className="rounded-lg border-2 border-sun bg-panel p-4">Les compteurs sont injoignables pour le moment.</p>
  }
  if (stats.total === 0) return <p>Aucune visite comptée sur les 30 derniers jours.</p>
  return (
    <>
      <p className="text-lg">
        <strong>{n.format(stats.total)}</strong> pages vues sur les 30 derniers jours.
      </p>
      <div className="overflow-x-auto" role="region" aria-labelledby="titre-totaux" tabIndex={0}>
        <table className="w-full border-collapse text-left">
          <caption id="titre-totaux" className="mb-2 text-left text-xl font-bold">
            Total par page
          </caption>
          <thead>
            <tr className="border-b-2 border-ink">
              <th scope="col" className="p-2">Page</th>
              <th scope="col" className="p-2 text-right">Vues</th>
            </tr>
          </thead>
          <tbody>
            {stats.byPath.map((p) => (
              <tr key={p.path} className="border-b border-line">
                <th scope="row" className="p-2 font-normal"><code>{p.path}</code></th>
                <td className="p-2 text-right tabular-nums">{n.format(p.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="overflow-x-auto" role="region" aria-labelledby="titre-jours" tabIndex={0}>
        <table className="w-full border-collapse text-left">
          <caption id="titre-jours" className="mb-2 text-left text-xl font-bold">
            Vues par page et par jour
          </caption>
          <thead>
            <tr className="border-b-2 border-ink">
              <th scope="col" className="p-2">Jour</th>
              <th scope="col" className="p-2">Page</th>
              <th scope="col" className="p-2 text-right">Vues</th>
            </tr>
          </thead>
          <tbody>
            {stats.rows.map((r) => (
              <tr key={`${r.day}${r.path}`} className="border-b border-line">
                <td className="p-2">{dayFormat.format(new Date(r.day))}</td>
                <td className="p-2"><code>{r.path}</code></td>
                <td className="p-2 text-right tabular-nums">{n.format(r.count)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}

export default function Page() {
  return (
    <div className="grid gap-6">
      <header className="prose-museum">
        <h1 className="mb-3 text-4xl">Statistiques de visite</h1>
        <p className="text-lg">
          Ces chiffres sont publics. Le musée compte seulement le nombre de vues de chaque page, par jour, sur son propre
          serveur : pas de cookie, pas d&apos;adresse IP, pas d&apos;identifiant, aucun service tiers.
        </p>
      </header>
      <StatsTables />
    </div>
  )
}
