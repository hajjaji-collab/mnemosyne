import { askCopilot } from '@/lib/ai/copilot'
import { CopilotInput } from '@/lib/ai/schema'
import { flags } from '@/lib/flags'
import { clientKey, rateLimit } from '@/lib/ratelimit'

export async function POST(request: Request) {
  if (!flags.copilot) return Response.json({ error: 'Le copilote est fermé pour le moment.' }, { status: 404 })

  const limit = rateLimit(clientKey(request.headers))
  if (!limit.ok) {
    return Response.json(
      { error: 'Trop de questions d’un coup. Réessayez dans une minute.' },
      { status: 429, headers: { 'retry-after': String(limit.retryAfter) } },
    )
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return Response.json({ error: 'Corps JSON invalide.' }, { status: 400 })
  }
  const input = CopilotInput.safeParse(body)
  if (!input.success) {
    return Response.json({ error: 'Requête invalide.', issues: input.error.issues.map((i) => i.message) }, { status: 400 })
  }
  return Response.json(await askCopilot(input.data))
}
