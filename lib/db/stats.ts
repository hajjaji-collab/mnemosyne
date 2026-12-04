// First-party audience counter: (path, day, count) only. No cookie, IP, user agent or identifier.
import { getExhibit, getRoom, getTour } from '../museum/catalogue'
import { pipeline, RETENTION_SECONDS } from './redis'

const STATIC = new Set([
  '/', '/frise', '/visites', '/visite-3d', '/expositions', '/souvenirs', '/copilote', '/copilote/comment-ca-marche',
  '/stats', '/jury', '/credits', '/accessibilite', '/mentions-legales', '/confidentialite',
])

/** Only real routes of the site are counted, so the table can't be filled with junk. */
export function isSitePath(path: string): boolean {
  if (typeof path !== 'string' || path.length > 120) return false
  if (STATIC.has(path)) return true
  let m = path.match(/^\/salles\/([a-z]+)$/)
  if (m) return !!getRoom(m[1])
  m = path.match(/^\/oeuvres\/([a-z0-9-]+)$/)
  if (m) return !!getExhibit(m[1])
  m = path.match(/^\/frise\/salle\/([a-z]+)$/)
  if (m) return !!getRoom(m[1])
  m = path.match(/^\/visites\/([a-z0-9-]+)\/(\d{1,2})$/)
  if (m) {
    const tour = getTour(m[1])
    const step = Number(m[2])
    return !!tour && step >= 1 && step <= tour.steps.length
  }
  return false
}

// Storage in Redis: one hash per day, `mnemo:views:<YYYY-MM-DD>` (UTC), with one counter per page path.
// Each day's hash expires after RETENTION_SECONDS.
const dayKey = (day: string) => `mnemo:views:${day}`
const isoDay = (ms: number) => new Date(ms).toISOString().slice(0, 10)

export async function recordHit(path: string): Promise<void> {
  const k = dayKey(isoDay(Date.now()))
  await pipeline([
    ['HINCRBY', k, path, 1],
    ['EXPIRE', k, RETENTION_SECONDS],
  ])
}

export type ViewRow = { path: string; day: string; count: number }

export async function getStats(days = 30): Promise<{ rows: ViewRow[]; byPath: { path: string; total: number }[]; total: number }> {
  const now = Date.now()
  const list = Array.from({ length: days + 1 }, (_, i) => isoDay(now - i * 86_400_000))
  const hashes = await pipeline(list.map((d) => ['HGETALL', dayKey(d)]))
  const rows: ViewRow[] = []
  hashes.forEach((flat, i) => {
    // HGETALL answers [field, value, field, value, ...].
    const items = Array.isArray(flat) ? (flat as string[]) : []
    const dayRows: ViewRow[] = []
    for (let k = 0; k + 1 < items.length; k += 2) {
      const count = Number(items[k + 1])
      if (Number.isFinite(count) && count > 0) dayRows.push({ path: items[k], day: list[i], count })
    }
    rows.push(...dayRows.sort((a, b) => b.count - a.count))
  })
  const totals = new Map<string, number>()
  for (const r of rows) totals.set(r.path, (totals.get(r.path) ?? 0) + r.count)
  const byPath = [...totals.entries()].map(([path, total]) => ({ path, total })).sort((a, b) => b.total - a.total)
  return { rows, byPath, total: byPath.reduce((n, p) => n + p.total, 0) }
}
