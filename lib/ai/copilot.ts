// The copilot: one call to an OpenAI-compatible chat endpoint, or the no-AI mode.
import { searchExhibits } from '../museum/search'
import { fallbackAnswer, inferPreferences } from './fallback'
import { systemPrompt, userPrompt } from './prompt'
import { toExhibitRefs } from './refs'
import { MAX_ANSWER, ModelAnswer, type CopilotInput, type CopilotResponse } from './schema'

const TIMEOUT_MS = 8000
const CACHE_TTL = 3_600_000
const CACHE_MAX = 200
const COOLDOWN_MS = 60_000

const cache = new Map<string, { at: number; value: CopilotResponse }>()
let coolUntil = 0

export type AiConfig = { baseUrl: string; model: string; apiKey: string }

export function aiConfig(env: NodeJS.ProcessEnv = process.env): AiConfig | null {
  const { AI_BASE_URL, AI_MODEL, AI_API_KEY } = env
  if (!AI_BASE_URL || !AI_MODEL || !AI_API_KEY) return null
  return { baseUrl: AI_BASE_URL.replace(/\/+$/, ''), model: AI_MODEL, apiKey: AI_API_KEY }
}

/** Public, non-secret description of the provider for the "comment ça marche" page. */
export function aiDescription(): { configured: boolean; host?: string; model?: string } {
  const c = aiConfig()
  if (!c) return { configured: false }
  try {
    return { configured: true, host: new URL(c.baseUrl).host, model: c.model }
  } catch {
    return { configured: true, model: c.model }
  }
}

export function cacheKey(input: CopilotInput): string {
  const q = input.question.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim()
  return JSON.stringify([q, input.minutes ?? null, [...(input.interests ?? [])].sort()])
}

/** Validates the model's JSON and applies the server rules (known slugs only, length cap). */
export function postProcess(raw: string): CopilotResponse {
  const parsed = ModelAnswer.parse(JSON.parse(raw))
  const answer = parsed.answer.length > MAX_ANSWER ? `${parsed.answer.slice(0, MAX_ANSWER - 1).trimEnd()}…` : parsed.answer
  return {
    mode: 'ia',
    answer,
    exhibits: parsed.outOfScope ? [] : toExhibitRefs(parsed.exhibitSlugs, 8),
    outOfScope: parsed.outOfScope,
  }
}

class RateLimited extends Error {}

async function callModel(config: AiConfig, input: CopilotInput, fetchImpl: typeof fetch): Promise<CopilotResponse> {
  const { minutes, interests } = inferPreferences(input)
  const matches = searchExhibits(input.question, {}, 8)
  const res = await fetchImpl(`${config.baseUrl}/chat/completions`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${config.apiKey}` },
    signal: AbortSignal.timeout(TIMEOUT_MS),
    body: JSON.stringify({
      model: config.model,
      temperature: 0.3,
      max_tokens: 500,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: systemPrompt() },
        { role: 'user', content: userPrompt({ ...input, minutes, interests }, matches) },
      ],
    }),
  })
  if (res.status === 429) throw new RateLimited()
  if (!res.ok) throw new Error(`AI provider answered ${res.status}`)
  const data = (await res.json()) as { choices?: { message?: { content?: unknown } }[] }
  const content = data.choices?.[0]?.message?.content
  if (typeof content !== 'string') throw new Error('AI provider returned no content')
  return postProcess(content)
}

/** Answers a visitor. Never throws: any failure becomes the no-AI mode. */
export async function askCopilot(
  input: CopilotInput,
  { config = aiConfig(), fetchImpl = fetch, now = Date.now() }: { config?: AiConfig | null; fetchImpl?: typeof fetch; now?: number } = {},
): Promise<CopilotResponse> {
  if (!config || now < coolUntil) return fallbackAnswer(input)

  const key = cacheKey(input)
  const hit = cache.get(key)
  if (hit && now - hit.at < CACHE_TTL) return hit.value

  try {
    const value = await callModel(config, input, fetchImpl)
    if (cache.size >= CACHE_MAX) cache.delete(cache.keys().next().value as string)
    cache.set(key, { at: now, value })
    return value
  } catch (error) {
    if (error instanceof RateLimited) {
      coolUntil = now + COOLDOWN_MS
      console.warn('[copilot] provider rate limit: no-AI mode for 60 s')
    } else {
      console.warn('[copilot] falling back to no-AI mode:', error instanceof Error ? error.message : 'unknown error')
    }
    return fallbackAnswer(input)
  }
}

/** Test helper. */
export function resetCopilotState(): void {
  cache.clear()
  coolUntil = 0
}
