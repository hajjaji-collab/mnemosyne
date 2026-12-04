// First-party audience counter: (path, day, count) only. No cookie, IP, user agent or identifier.
import { getExhibit, getRoom, getTour } from '../museum/catalogue'
import { rest } from './supabase'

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

export async function recordHit(path: string): Promise<void> {
  await rest('rpc/hit', { method: 'POST', body: { p_path: path } })
}

export type ViewRow = { path: string; day: string; count: number }

export async function getStats(days = 30): Promise<{ rows: ViewRow[]; byPath: { path: string; total: number }[]; total: number }> {
  const since = new Date(Date.now() - days * 86_400_000).toISOString().slice(0, 10)
  const rows = await rest<ViewRow[]>(`page_views?select=path,day,count&day=gte.${since}&order=day.desc,count.desc&limit=2000`)
  const totals = new Map<string, number>()
  for (const r of rows) totals.set(r.path, (totals.get(r.path) ?? 0) + r.count)
  const byPath = [...totals.entries()].map(([path, total]) => ({ path, total })).sort((a, b) => b.total - a.total)
  return { rows, byPath, total: byPath.reduce((n, p) => n + p.total, 0) }
}
