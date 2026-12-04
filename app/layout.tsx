import type { Metadata } from 'next'
import { Atkinson_Hyperlegible, IBM_Plex_Mono, Instrument_Serif, Source_Sans_3 } from 'next/font/google'
import Link from 'next/link'
import { Suspense } from 'react'
import { A11yPanel } from '@/components/A11yPanel'
import { AnomalyHunt } from '@/components/anomalies/AnomalyHunt'
import { FooterClock } from '@/components/anomalies/FooterClock'
import { HitBeacon } from '@/components/HitBeacon'
import { HallwayHost } from '@/components/lobby3d/HallwayHost'
import { YouAreHere } from '@/components/location/YouAreHere'
import { Mnemo } from '@/components/mascot/Mnemo'
import { flags } from '@/lib/flags'
import { anomalyAt, getActiveAnomalies, getExhibits, getRooms } from '@/lib/museum/catalogue'
import { getLocationContext } from '@/lib/museum/locationContext'
import { PREFS_INLINE_SCRIPT } from '@/lib/prefs'
import { siteUrl } from '@/lib/site'
import './globals.css'

// next/font self-hosts the files: no request to Google at runtime.
// Instrument Serif: a tall, condensed, high-contrast serif for titles (a Renaissance-catalogue feel).
// Plex Mono: metadata (years, numbers).
const instrument = Instrument_Serif({ subsets: ['latin'], weight: '400', style: ['normal', 'italic'], variable: '--font-instrument' })
const plexMono = IBM_Plex_Mono({ subsets: ['latin'], variable: '--font-plex-mono', weight: ['400', '500'] })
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

/** The museum's mark: an arched doorway holding an hourglass whose sand flows upward. */
function LogoMark() {
  return (
    <svg className="site-logo-mark" viewBox="0 0 40 40" aria-hidden="true">
      <path d="M6 38V18a14 14 0 0 1 28 0v20" fill="none" stroke="var(--brass)" strokeWidth="2.2" />
      <path d="M2 38h36" stroke="var(--brass)" strokeWidth="2.2" />
      <path d="M14 14h12l-6 9 6 9H14l6-9z" fill="none" stroke="var(--ink)" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M17 15h6l-3 4.5z" fill="url(#holo-mark)" />
      <defs>
        <linearGradient id="holo-mark" x1="0" x2="1">
          <stop offset="0" stopColor="#d4a24c" />
          <stop offset="1" stopColor="#a2352a" />
        </linearGradient>
      </defs>
    </svg>
  )
}

const nav = [
  { href: '/', label: 'Hall' },
  { href: '/salles', label: 'Salles' },
  { href: '/frise', label: 'Frise' },
  { href: '/visites', label: 'Visites' },
  { href: '/visite-3d', label: 'Visite 3D' },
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
  // "Vous êtes ici" and the 3D hallway: plain data built on the server (rule 4).
  const location = getLocationContext()
  // Plain props for the mascot: it never reads content itself.
  const mascotRooms = Object.fromEntries(getRooms().map((r) => [r.id, { name: r.name, tagline: r.tagline }]))
  const mascotTitles = Object.fromEntries(getExhibits().map((e) => [e.slug, e.title]))
  return (
    <html
      lang="fr"
      className={`${instrument.variable} ${plexMono.variable} ${sourceSans.variable} ${atkinson.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: PREFS_INLINE_SCRIPT }} />
      </head>
      <body className="flex min-h-screen flex-col">
        <a href="#contenu" className="skip-link">
          Aller au contenu
        </a>

        <header className="site-header">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
            <Link href="/" className="site-logo">
              <LogoMark />
              <span>
                <span className="site-logo-word">MNÉMOSYNE</span>
                <span className="site-logo-sub">musée des souvenirs du futur · 2006–2046</span>
              </span>
            </Link>
            <nav aria-label="Navigation principale" className="site-nav">
              <ul className="flex flex-wrap gap-x-1 gap-y-1">
                {nav.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href}>{item.label}</Link>
                  </li>
                ))}
              </ul>
            </nav>
            <div className="ml-auto flex flex-wrap items-center gap-2">
              {anomalyCount > 0 && <AnomalyHunt total={anomalyCount} />}
              <A11yPanel />
            </div>
          </div>
          <div className="where-bar">
            <div className="mx-auto max-w-6xl px-4 py-1">
              <YouAreHere ctx={location} />
            </div>
          </div>
          <hr className="holo-line" />
        </header>

        <main id="contenu" tabIndex={-1} className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
          {children}
        </main>

        <footer className="site-footer border-t border-line">
          <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 text-sm md:grid-cols-[1.2fr_2fr]">
            <div className="grid content-start gap-2">
              <p className="site-logo-word">MNÉMOSYNE</p>
              <p className="text-muted">
                Un musée des réussites de l&apos;humanité, de 2006 à 2046, gardé de mémoire. Nuit de l&apos;Info 2026.
              </p>
            </div>
            <div className="grid content-start gap-3">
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
            </div>
          </div>
        </footer>

        <HitBeacon />
        {flags.hallway && flags.immersive && (
          <Suspense fallback={null}>
            <HallwayHost ctx={location} />
          </Suspense>
        )}
        {flags.mascot && (
          <Mnemo rooms={mascotRooms} titles={mascotTitles} reflectionAnomaly={anomalyAt('mascot')?.id} />
        )}
      </body>
    </html>
  )
}
