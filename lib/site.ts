// Site-wide helpers: absolute URLs and share links (plain URLs, no SDK, no request until clicked).

const FALLBACK_URL = 'http://localhost:3000'

/** Public site origin, from the server-only SITE_URL env var, without a trailing slash. */
export function siteUrl(): string {
  return (process.env.SITE_URL || FALLBACK_URL).replace(/\/+$/, '')
}

export function absoluteUrl(path: string): string {
  return `${siteUrl()}${path.startsWith('/') ? path : `/${path}`}`
}

export type ShareLink = { network: string; label: string; href: string }

/** Share intents for Mastodon, Bluesky and LinkedIn. */
export function shareLinks(title: string, url: string): ShareLink[] {
  const text = `${title} · MNÉMOSYNE, le musée des souvenirs du futur ${url}`
  return [
    { network: 'Mastodon', label: 'Partager sur Mastodon', href: `https://mastodonshare.com/?text=${encodeURIComponent(text)}` },
    { network: 'Bluesky', label: 'Partager sur Bluesky', href: `https://bsky.app/intent/compose?text=${encodeURIComponent(text)}` },
    {
      network: 'LinkedIn',
      label: 'Partager sur LinkedIn',
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
    },
  ]
}
