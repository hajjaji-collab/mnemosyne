import { cacheLife } from 'next/cache'
import { getEphemeral, getExhibit } from '@/lib/museum/catalogue'
import { ExhibitionNow } from './ExhibitionNow'

/** Time of this cached render; it is refreshed with the cache entry, about once a minute. */
function renderTime(): number {
  return Date.now()
}

/**
 * Server part of the current-exhibition block. Cached for about a minute, so the HTML
 * (what a visitor without JS sees) is part of the page and stays close to the real time.
 */
export async function ExhibitionSlot({ headingLevel }: { headingLevel?: 'h2' | 'h3' }) {
  'use cache'
  cacheLife('minutes')
  const schedule = getEphemeral()
  const titles = Object.fromEntries(
    [...new Set(schedule.flatMap((e) => e.exhibits))].map((slug) => [slug, getExhibit(slug)?.title ?? slug]),
  )
  return <ExhibitionNow schedule={schedule} titles={titles} renderedAt={renderTime()} headingLevel={headingLevel} />
}
