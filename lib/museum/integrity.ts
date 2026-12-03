// Fading memories: how clear each exhibit image is, from 15 to 100.
// Pure functions first, then a small localStorage adapter ("mnemo:integrity"). No server imports.

export const INTEGRITY_KEY = 'mnemo:integrity'
export const FLOOR = 15
export const DECAY_PER_HOUR = 8
export const LOW = 35

/** Last restore (or first sighting): value at that moment and its timestamp in ms. */
export type MemoryRecord = { v: number; t: number }
export type IntegrityState = Record<string, MemoryRecord>

/** Stable 32-bit FNV-1a hash of a string. */
export function hash(text: string): number {
  let h = 0x811c9dc5
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
  }
  return h >>> 0
}

/** First-sighting value, 40–90, the same for everyone. */
export function seedIntegrity(slug: string): number {
  return 40 + (hash(slug) % 51)
}

/** Value now: it loses 8 points per hour since the record, never below 15. */
export function integrityAt(record: MemoryRecord, now: number): number {
  const hours = Math.max(0, now - record.t) / 3_600_000
  return Math.round(Math.max(FLOOR, record.v - DECAY_PER_HOUR * hours))
}

/** Reads an exhibit, creating its first-sighting record if needed. */
export function sight(state: IntegrityState, slug: string, now: number): { state: IntegrityState; value: number } {
  const record = state[slug]
  if (record) return { state, value: integrityAt(record, now) }
  const fresh = { v: seedIntegrity(slug), t: now }
  return { state: { ...state, [slug]: fresh }, value: fresh.v }
}

/** Reading, listening or touring an exhibit brings it back to 100. */
export function restore(state: IntegrityState, slug: string, now: number): IntegrityState {
  return { ...state, [slug]: { v: 100, t: now } }
}

/** Keeps only well-formed records. */
export function parseIntegrity(raw: unknown): IntegrityState {
  if (!raw || typeof raw !== 'object') return {}
  const out: IntegrityState = {}
  for (const [slug, value] of Object.entries(raw as Record<string, unknown>)) {
    if (!value || typeof value !== 'object') continue
    const { v, t } = value as Record<string, unknown>
    if (typeof v === 'number' && typeof t === 'number' && v >= FLOOR && v <= 100 && Number.isFinite(t)) {
      out[slug] = { v, t }
    }
  }
  return out
}

/** Value now without recording anything: unseen exhibits count at their seed value. */
export function peek(state: IntegrityState, slug: string, now: number): number {
  const record = state[slug]
  return record ? integrityAt(record, now) : seedIntegrity(slug)
}

/** Average integrity of a group of exhibits (a room), 100 when the group is empty. */
export function averageIntegrity(state: IntegrityState, slugs: string[], now: number): number {
  if (slugs.length === 0) return 100
  return Math.round(slugs.reduce((sum, slug) => sum + peek(state, slug, now), 0) / slugs.length)
}

/** A room door looks faded below this average. */
export const DOOR_FADED = 50

// ---------------------------------------------------------------------------
// localStorage adapter (browser only, wrapped in try/catch)
// ---------------------------------------------------------------------------

function load(): IntegrityState {
  try {
    return parseIntegrity(JSON.parse(localStorage.getItem(INTEGRITY_KEY) ?? 'null'))
  } catch {
    return {}
  }
}

function save(state: IntegrityState): void {
  try {
    localStorage.setItem(INTEGRITY_KEY, JSON.stringify(state))
  } catch {
    // Storage blocked: fading still works for this page view.
  }
}

/** Current integrity of an exhibit for this visitor (records the first sighting). */
export function readIntegrity(slug: string, now = Date.now()): number {
  const before = load()
  const { state, value } = sight(before, slug, now)
  if (state !== before) save(state)
  return value
}

/** Brings an exhibit back to 100 for this visitor. */
export function restoreIntegrity(slug: string, now = Date.now()): void {
  save(restore(load(), slug, now))
}

/** Average integrity of each room for this visitor, without recording first sightings. */
export function readRoomIntegrity(rooms: Record<string, string[]>, now = Date.now()): Record<string, number> {
  const state = load()
  return Object.fromEntries(Object.entries(rooms).map(([id, slugs]) => [id, averageIntegrity(state, slugs, now)]))
}
