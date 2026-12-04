import Link from 'next/link'
import { legal } from '@/lib/legal'

export const metadata = { title: 'Mentions légales' }

export default function Page() {
  return (
    <div className="prose-museum">
      <h1 className="mb-4 text-4xl">Mentions légales</h1>
      <p>Informations prévues par l&apos;article 6 de la loi pour la confiance dans l&apos;économie numérique (LCEN).</p>

      <h2>Éditeur du site</h2>
      <p>
        {legal.publisher}.<br />
        {legal.publisherStatus}.<br />
        Contact : <a href={`mailto:${legal.contactEmail}`}>{legal.contactEmail}</a>
      </p>

      <h2>Directeur ou directrice de la publication</h2>
      <p>{legal.director}.</p>

      <h2>Hébergement du site</h2>
      <p>
        {legal.host.name}, {legal.host.address}. <a href={legal.host.site}>{legal.host.site}</a>
      </p>

      <h2>Hébergement de la base de données</h2>
      <p>
        {legal.database.name}, {legal.database.address}. <a href={legal.database.site}>{legal.database.site}</a>. Les
        données du livre d&apos;or et du compteur de visites sont stockées dans une base Redis située en{' '}
        {legal.database.region}.
      </p>

      <h2>Propriété intellectuelle</h2>
      <p>
        Les textes et illustrations sont des créations originales de l&apos;équipe, sauf mention contraire. Les crédits
        de chaque image sont listés sur la page <Link href="/credits">Crédits</Link>. Mnémo, la mascotte, est un
        personnage original.
      </p>
      <p>
        Les « souvenirs du futur » (2026–2046) sont des fictions. Les « faits réels » (2006–2026) citent leurs sources.
      </p>

      <h2>Données personnelles</h2>
      <p>
        Voir la <Link href="/confidentialite">politique de confidentialité</Link>.
      </p>
    </div>
  )
}
