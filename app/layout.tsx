import type { Metadata } from 'next'
import { Atkinson_Hyperlegible, Raleway, Source_Sans_3 } from 'next/font/google'
import Link from 'next/link'
import { A11yPanel } from '@/components/A11yPanel'
import { AnomalyHunt } from '@/components/anomalies/AnomalyHunt'
import { FooterClock } from '@/components/anomalies/FooterClock'
import { HitBeacon } from '@/components/HitBeacon'
import { Mnemo } from '@/components/mascot/Mnemo'
import { flags } from '@/lib/flags'
import { anomalyAt, getActiveAnomalies, getExhibits, getRooms } from '@/lib/museum/catalogue'
import { PREFS_INLINE_SCRIPT } from '@/lib/prefs'
import { siteUrl } from '@/lib/site'
import './globals.css'

// next/font self-hosts the files: no request to Google at runtime.
const raleway = Raleway({ subsets: ['latin'], variable: '--font-raleway', weight: ['700', '800'] })
const sourceSans = Source_Sans_3({ subsets: ['latin'], variable: '--font-source-sans' })
const atkinson = Atkinson_Hyperlegible({
  subsets: ['latin'],
  variable: '--font-atkinson',
  weight: ['400', '700'],
  preload: false, // only used when the visitor turns on the legibility option
})

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  openGraph: { siteName: 'MNÉMOSYNE', locale: 'fr_FR', type: 'website' },
  title: { default: 'MNÉMOSYNE, le musée des souvenirs du futur', template: '%s · MNÉMOSYNE' },
  description:
    "Un musée en ligne des réussites de l'humanité entre 2006 et 2046, raconté par quelqu'un qui revient de 2046. Ses souvenirs commencent à s'effacer.",
}

const nav = [
  { href: '/', label: 'Hall' },
  { href: '/#salles', label: 'Salles' },
  { href: '/frise', label: 'Frise' },
  { href: '/visites', label: 'Visites' },
  { href: '/expositions', label: 'Expositions' },
  { href: '/souvenirs', label: 'Souvenirs' },
  { href: '/copilote', label: 'Copilote' },
] as const

const footerLinks = [
  { href: '/mentions-legales', label: 'Mentions légales' },
  { href: '/confidentialite', label: 'Confidentialité' },
  { href: '/accessibilite', label: 'Accessibilité' },
  { href: '/credits', label: 'Crédits' },
  { href: '/stats', label: 'Stats' },
  { href: '/jury', label: 'Jury' },
] as const

export default function RootLayout({ children }: LayoutProps<'/'>) {
  const anomalyCount = getActiveAnomalies().length
  const clockAnomaly = anomalyAt('footer-clock')?.id
  // Plain props for the mascot: it never reads content itself.
  const mascotRooms = Object.fromEntries(getRooms().map((r) => [r.id, { name: r.name, tagline: r.tagline }]))
  const mascotTitles = Object.fromEntries(getExhibits().map((e) => [e.slug, e.title]))
  return (
    <html
      lang="fr"
      className={`${raleway.variable} ${sourceSans.variable} ${atkinson.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: PREFS_INLINE_SCRIPT }} />
      </head>
      <body className="flex min-h-screen flex-col">
        <a href="#contenu" className="skip-link">
          Aller au contenu
        </a>

        <header className="bg-night text-white">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
            <Link
              href="/"
              className="font-display text-xl font-extrabold tracking-wide text-white no-underline"
            >
              MNÉMOSYNE
            </Link>
            <nav aria-label="Navigation principale">
              <ul className="flex flex-wrap gap-x-4 gap-y-1">
                {nav.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} className="text-white underline-offset-4 hover:underline">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <div className="ml-auto flex flex-wrap items-center gap-2">
              {anomalyCount > 0 && <AnomalyHunt total={anomalyCount} />}
              <A11yPanel />
            </div>
          </div>
        </header>

        <main id="contenu" tabIndex={-1} className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
          {children}
        </main>

        <footer className="border-t border-line bg-panel">
          <div className="mx-auto max-w-6xl px-4 py-6 text-sm">
            <nav aria-label="Informations du site">
              <ul className="flex flex-wrap gap-x-5 gap-y-2">
                {footerLinks.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href}>{item.label}</Link>
                  </li>
                ))}
              </ul>
            </nav>
            <FooterClock reverseIn="/salles/curiosites" anomaly={clockAnomaly} />
            <p className="mt-3 text-muted">
              MNÉMOSYNE, un musée des souvenirs du futur. Nuit de l&apos;Info 2026.
            </p>
          </div>
        </footer>

        <HitBeacon />
        {flags.mascot && (
          <Mnemo rooms={mascotRooms} titles={mascotTitles} reflectionAnomaly={anomalyAt('mascot')?.id} />
        )}
      </body>
    </html>
  )
}
