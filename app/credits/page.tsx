import Link from 'next/link'
import { getCredits } from '@/lib/museum/catalogue'

export const metadata = { title: 'Crédits' }

export default function Page() {
  const credits = getCredits()
  return (
    <div className="prose-museum grid gap-4">
      <h1 className="text-4xl">Crédits</h1>
      <p>
        Toutes les images du musée sont originales, générées par l&apos;équipe ou issues de Wikimedia Commons. Voici
        l&apos;origine de chacune.
      </p>
      <h2>Images des souvenirs</h2>
      <ul className="list-disc pl-6">
        {credits.map((c) => (
          <li key={c.slug}>
            <Link href={`/oeuvres/${c.slug}`}>{c.title}</Link> : {c.credit}
            {c.creditUrl && (
              <>
                {' '}
                (<a href={c.creditUrl}>source et licence</a>)
              </>
            )}
          </li>
        ))}
      </ul>
      <h2>Polices</h2>
      <p>
        Instrument Serif, Source Sans 3, IBM Plex Mono et Atkinson Hyperlegible, sous licence SIL Open Font License,
        servies depuis ce site.
      </p>
    </div>
  )
}
