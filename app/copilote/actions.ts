'use server'

import { headers } from 'next/headers'
import { askCopilot } from '@/lib/ai/copilot'
import { EXAMPLE_QUERIES } from '@/lib/ai/examples'
import { CopilotInput, type CopilotResponse } from '@/lib/ai/schema'
import { flags } from '@/lib/flags'
import { clientKey, rateLimit } from '@/lib/ratelimit'

export type AskState = { question: string; result?: CopilotResponse; error?: string }

/**
 * Form action for /copilote. Works without JS (plain form post) and with JS (no reload).
 * The example buttons send `example` (an id, never free text) instead of the question field.
 */
export async function ask(_prev: AskState, form: FormData): Promise<AskState> {
  const example = EXAMPLE_QUERIES.find((q) => q.id === form.get('example'))
  const question = example?.question ?? String(form.get('question') ?? '')
  if (!flags.copilot) return { question, error: 'Le copilote est fermé pour le moment.' }
  if (!rateLimit(clientKey(await headers())).ok) {
    return { question, error: 'Trop de questions d’un coup. Réessayez dans une minute.' }
  }
  const minutes = example ? undefined : Number(form.get('minutes')) || undefined
  const interests = example ? [] : form.getAll('interests').map(String)
  const input = CopilotInput.safeParse({
    question,
    ...(minutes ? { minutes } : {}),
    ...(interests.length ? { interests } : {}),
  })
  if (!input.success) return { question, error: input.error.issues[0]?.message ?? 'Question invalide.' }
  return { question, result: await askCopilot(input.data) }
}
