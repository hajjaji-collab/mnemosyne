import { getExhibit } from '../museum/catalogue'
import type { CopilotExhibit } from './schema'

/** Keeps only slugs that exist in the catalogue (never trust a model's slug), deduplicated. */
export function toExhibitRefs(slugs: string[], max = 10): CopilotExhibit[] {
  const out: CopilotExhibit[] = []
  for (const slug of new Set(slugs)) {
    const e = getExhibit(slug)
    if (e) out.push({ slug: e.slug, title: e.title, room: e.room, year: e.year, kind: e.kind })
    if (out.length >= max) break
  }
  return out
}
