import Link from 'next/link'
import { cacheLife, cacheTag } from 'next/cache'
import { MemoryForm } from '@/components/guestbook/MemoryForm'
import { listMemories, type Memory } from '@/lib/db/memories'
import { flags } from '@/lib/flags'

export const metadata = { title: 'Livre d’or des souvenirs du futur' }

const dateFormat = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'long', timeZone: 'Europe/Paris' })

/**
 * Cached for a few seconds and part of the HTML, so the list shows without JavaScript.
 * Posting a memory expires the "memories" tag at once.
 */
async function MemoryList() {
  'use cache'
  cacheLife({ stale: 30, revalidate: 10, expire: 3600 })
  cacheTag('memories')
  let memories: Memory[]
  try {
    memories = await listMemories(50)
  } catch {
    return (
      <p className="rounded-lg border-2 border-sun bg-panel p-4">
        Les pages du livre d&apos;or sont brouillées : je n&apos;arrive pas à m&apos;en souvenir pour le moment.
        Revenez un peu plus tard, elles reviendront.
      </p>
    )
  }
  if (memories.length === 0) {
    return <p>Le livre d&apos;or est encore vierge. Soyez la première personne à y laisser un souvenir du futur.</p>
  }
  return (
    <ol className="grid gap-3" aria-label="Les derniers souvenirs déposés">
      {memories.map((m) => (
        <li key={m.id} className="rounded-lg border border-line bg-panel p-4">
          {/* Rendered as text by React, never as HTML */}
          <p className="text-lg">« {m.text} »</p>
          <p className="mt-1 text-sm text-muted">
            {m.author ? `${m.author}, ` : 'Anonyme, '}
            <time dateTime={m.created_at}>{dateFormat.format(new Date(m.created_at))}</time>
            {m.source === 'mcp' && ' · déposé par un assistant IA'}
          </p>
        </li>
      ))}
    </ol>
  )
}

export default function Page() {
  return (
    <div className="grid gap-8">
      <header className="prose-museum">
        <p className="!mb-2 font-bold uppercase tracking-widest text-muted">Livre d&apos;or</p>
        <h1 className="mb-3 text-4xl">Déposez un souvenir du futur</h1>
        <p className="text-lg">
          Le musée s&apos;arrête en 2046, mais l&apos;avenir est à construire. Laissez ici la réussite que vous aimeriez
          voir, ou celle à laquelle vous allez participer.
        </p>
        <p>
          Les souvenirs sont publics. Pour en faire retirer un, écrivez-nous (voir la{' '}
          <Link href="/confidentialite">politique de confidentialité</Link>).
        </p>
      </header>
      {flags.guestbook ? (
        <>
          <MemoryForm />
          <section aria-labelledby="titre-liste" className="grid gap-4">
            <h2 id="titre-liste" className="text-2xl">
              Les derniers souvenirs
            </h2>
            <MemoryList />
          </section>
        </>
      ) : (
        <p>Le livre d&apos;or est fermé pour le moment.</p>
      )}
    </div>
  )
}
