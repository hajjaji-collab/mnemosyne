// Tour progress records, stored client side in localStorage "mnemo:tours". Pure, no server imports.

export const stepHref = (tourId: string, step: number) => `/visites/${tourId}/${step}`

export const TOURS_KEY = 'mnemo:tours'

export type TourProgress = { step: number; total: number; done: boolean; at: number }
export type ToursProgress = Record<string, TourProgress>

/** Keeps only well-formed records. */
export function parseProgress(raw: unknown): ToursProgress {
  if (!raw || typeof raw !== 'object') return {}
  const out: ToursProgress = {}
  for (const [id, v] of Object.entries(raw as Record<string, unknown>)) {
    if (!v || typeof v !== 'object') continue
    const p = v as Record<string, unknown>
    const step = Number(p.step)
    const total = Number(p.total)
    if (!Number.isInteger(step) || !Number.isInteger(total) || step < 1 || total < 1 || step > total) continue
    out[id] = { step, total, done: p.done === true, at: Number(p.at) || 0 }
  }
  return out
}

/** Records a visited step. The furthest step wins; reaching the last step marks the tour done. */
export function recordStep(progress: ToursProgress, tour: string, step: number, total: number, now: number): ToursProgress {
  const prev = progress[tour]
  const done = step === total || (prev?.done ?? false)
  const furthest = prev && !prev.done ? Math.max(prev.step, step) : step
  return { ...progress, [tour]: { step: Math.min(furthest, total), total, done, at: now } }
}

/** The most recent unfinished tour, to offer "Reprendre". */
export function resumable(progress: ToursProgress): { tour: string; step: number; total: number } | undefined {
  const open = Object.entries(progress)
    .filter(([, p]) => !p.done)
    .sort(([, a], [, b]) => b.at - a.at)[0]
  return open && { tour: open[0], step: open[1].step, total: open[1].total }
}
