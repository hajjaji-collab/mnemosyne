// Best-effort, in-memory rate limit (per server instance). The key is hashed and never stored in clear.
import { createHash } from 'node:crypto'

const WINDOW_MS = 60_000
const buckets = new Map<string, number[]>()

export function rateLimit(key: string, limit = 10, now = Date.now()): { ok: boolean; retryAfter: number } {
  const id = createHash('sha256').update(key).digest('base64url').slice(0, 16)
  const recent = (buckets.get(id) ?? []).filter((t) => now - t < WINDOW_MS)
  if (recent.length >= limit) {
    buckets.set(id, recent)
    return { ok: false, retryAfter: Math.ceil((WINDOW_MS - (now - recent[0])) / 1000) }
  }
  recent.push(now)
  buckets.set(id, recent)
  if (buckets.size > 5000) buckets.clear() // memory guard
  return { ok: true, retryAfter: 0 }
}

/** The client address from proxy headers, only used as a rate-limit key. */
export function clientKey(headers: Headers): string {
  return headers.get('x-forwarded-for')?.split(',')[0].trim() || headers.get('x-real-ip') || 'anonyme'
}
