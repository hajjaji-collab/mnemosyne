// "Bug dans la matrice": which anomalies this visitor found, stored in localStorage "mnemo:anomalies".
// Pure helpers + a tiny adapter. The registry itself is loaded by catalogue.ts (getAnomalies).

export const ANOMALIES_KEY = 'mnemo:anomalies'
export const HUNT_KEY = 'mnemo:hunt'

/** Keeps unique, well-formed ids. */
export function parseFound(raw: unknown): string[] {
  if (!Array.isArray(raw)) return []
  return [...new Set(raw.filter((id): id is string => typeof id === 'string' && /^[a-z0-9-]+$/.test(id)))]
}

/** Adds an id once. `isNew` tells whether it was a first discovery. */
export function markFound(found: string[], id: string): { found: string[]; isNew: boolean } {
  if (found.includes(id)) return { found, isNew: false }
  return { found: [...found, id], isNew: true }
}

/** "3 / 7 anomalies trouvées" */
export function counterLabel(found: number, total: number): string {
  // French agreement follows the number found: 0 and 1 are singular.
  const s = found > 1 ? 's' : ''
  return `${found} / ${total} anomalie${s} trouvée${s}`
}

/** Index of the caption variant to show on a given visit (cycles, so it changes every time). */
export function variantFor(visit: number, count: number): number {
  return count > 0 ? ((visit % count) + count) % count : 0
}

export function readFound(): string[] {
  try {
    return parseFound(JSON.parse(localStorage.getItem(ANOMALIES_KEY) ?? 'null'))
  } catch {
    return []
  }
}

export function writeFound(found: string[]): void {
  try {
    localStorage.setItem(ANOMALIES_KEY, JSON.stringify(found))
  } catch {
    // Storage blocked: the discovery still counts for this page view.
  }
}
