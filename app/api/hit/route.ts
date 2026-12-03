import { z } from 'zod'
import { isSitePath, recordHit } from '@/lib/db/stats'
import { DbUnavailable } from '@/lib/db/supabase'

const Hit = z.object({ path: z.string().max(120) }).strict()

/** First-party page counter. Stores (path, day, count) only: no cookie, IP or user agent. */
export async function POST(request: Request) {
  let body: unknown
  try {
    body = JSON.parse(await request.text())
  } catch {
    return Response.json({ error: 'invalid body' }, { status: 400 })
  }
  const hit = Hit.safeParse(body)
  if (!hit.success) return Response.json({ error: 'invalid body' }, { status: 400 })
  if (!isSitePath(hit.data.path)) return new Response(null, { status: 204 })
  try {
    await recordHit(hit.data.path)
  } catch (error) {
    if (!(error instanceof DbUnavailable)) throw error
  }
  return new Response(null, { status: 204 })
}
