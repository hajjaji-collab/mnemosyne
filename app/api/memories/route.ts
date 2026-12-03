import { flags } from '@/lib/flags'
import { addMemory, checkMemory, listMemories } from '@/lib/db/memories'
import { DbUnavailable } from '@/lib/db/supabase'
import { clientKey, rateLimit } from '@/lib/ratelimit'

const unavailable = () => Response.json({ error: 'Le livre d’or est momentanément indisponible.' }, { status: 503 })

export async function GET() {
  if (!flags.guestbook) return Response.json({ error: 'Livre d’or fermé.' }, { status: 404 })
  try {
    return Response.json({ memories: await listMemories(50) })
  } catch (error) {
    if (error instanceof DbUnavailable) return unavailable()
    throw error
  }
}

export async function POST(request: Request) {
  if (!flags.guestbook) return Response.json({ error: 'Livre d’or fermé.' }, { status: 404 })
  if (!rateLimit(`memories:${clientKey(request.headers)}`, 5).ok) {
    return Response.json({ error: 'Un souvenir à la fois ! Réessayez dans une minute.' }, { status: 429 })
  }
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return Response.json({ error: 'Corps JSON invalide.' }, { status: 400 })
  }
  const checked = checkMemory(body)
  if (!checked.ok) return Response.json({ error: checked.error }, { status: 400 })
  try {
    return Response.json({ memory: await addMemory(checked.value, 'web') }, { status: 201 })
  } catch (error) {
    if (error instanceof DbUnavailable) return unavailable()
    throw error
  }
}
