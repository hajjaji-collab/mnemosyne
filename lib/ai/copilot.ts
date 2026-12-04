// The copilot: one call to an OpenAI-compatible chat endpoint, or the no-AI mode.
import { searchExhibits } from '../museum/search'
import { fallbackAnswer, inferPreferences } from './fallback'
import { guardAnswer, isBlocked } from './guard'
import { systemPrompt, userPrompt } from './prompt'
import { toExhibitRefs } from './refs'
import { MAX_ANSWER, MAX_UNCERTAINTY, ModelAnswer, type CopilotInput, type CopilotResponse } from './schema'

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

const cap = (text: string, max: number) => (text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text)

/** Shown with every AI answer: the model can be wrong, and the record is the reference. */
export const AI_LIMIT =
  'Réponse rédigée par une IA à partir des fiches du musée : elle peut contenir des erreurs. Les fiches et leurs sources font foi.'
/** Shown when an answer cites a memory of the future. */
export const FUTURE_LIMIT =
  'Les souvenirs datés après 2026 sont des souvenirs du futur imaginés par le musée : ce ne sont pas des faits.'

/**
 * Validates the model's JSON and applies the server rules: known slugs only, length caps,
 * and limits written by the server (never left to the model) on top of the model's own doubt.
 */
export function postProcess(raw: string): CopilotResponse {
  const parsed = ModelAnswer.parse(JSON.parse(raw))
  const exhibits = parsed.outOfScope ? [] : toExhibitRefs(parsed.exhibitSlugs, 8)
  const doubt = cap(parsed.uncertainty.trim(), MAX_UNCERTAINTY)
  const limits = [
    ...(doubt ? [doubt] : []),
    ...(exhibits.some((e) => e.kind === 'futur') ? [FUTURE_LIMIT] : []),
    AI_LIMIT,
  ]
  return {
    mode: 'ia',
    answer: cap(parsed.answer, MAX_ANSWER),
    exhibits,
    outOfScope: parsed.outOfScope,
    // An answer with no exhibit to back it cannot be fully sure.
    confidence: parsed.confidence === 'haute' && exhibits.length === 0 && !parsed.outOfScope ? 'moyenne' : parsed.confidence,
    limits,
    aiCalls: 1,
  }
}

class RateLimited extends Error {}

/** Models that think before answering and accept `reasoning_effort` (OpenAI's open-weight gpt-oss family). */
export const isReasoning = (model: string) => /gpt-oss/i.test(model)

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
      // Reasoning models (e.g. Groq's openai/gpt-oss-20b) count their thinking in max_tokens: keep it short
      // and leave room for the JSON answer. Other models get the plain 500-token budget.
      ...(isReasoning(config.model) ? { max_tokens: 1500, reasoning_effort: 'low' } : { max_tokens: 500 }),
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

/** The no-AI answer, saying how many calls were attempted before it (1 after a failed call). */
function withoutAi(input: CopilotInput, aiCalls: 0 | 1, fallbackReason?: string): CopilotResponse {
  const answer = fallbackAnswer(input)
  if (answer.exhibits.some((e) => e.kind === 'futur')) answer.limits.push(FUTURE_LIMIT)
  return fallbackReason ? { ...answer, aiCalls, fallbackReason } : { ...answer, aiCalls }
}

/** A short, non-secret code for a failed AI call: the HTTP status, a timeout, or a bad answer. */
function reasonOf(error: unknown): string {
  if (error instanceof RateLimited) return 'http-429'
  if (!(error instanceof Error)) return 'unknown'
  if (error.name === 'TimeoutError' || error.name === 'AbortError') return 'timeout'
  const status = /answered (\d{3})/.exec(error.message)
  if (status) return `http-${status[1]}`
  if (/no content/.test(error.message)) return 'no-content'
  if (error instanceof SyntaxError || /json/i.test(error.message)) return 'invalid-json'
  return 'network'
}

/**
 * Answers a visitor. Never throws: any failure becomes the no-AI mode.
 * Order: server guard (0 call) → cache (0 call) → one AI call → no-AI mode on any failure.
 */
export async function askCopilot(
  input: CopilotInput,
  { config = aiConfig(), fetchImpl = fetch, now = Date.now() }: { config?: AiConfig | null; fetchImpl?: typeof fetch; now?: number } = {},
): Promise<CopilotResponse> {
  if (isBlocked(input.question)) return guardAnswer()
  if (!config || now < coolUntil) return withoutAi(input, 0)

  const key = cacheKey(input)
  const hit = cache.get(key)
  if (hit && now - hit.at < CACHE_TTL) return { ...hit.value, aiCalls: 0, cached: true }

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
    return withoutAi(input, 1, reasonOf(error))
  }
}

/** Test helper. */
export function resetCopilotState(): void {
  cache.clear()
  coolUntil = 0
}
