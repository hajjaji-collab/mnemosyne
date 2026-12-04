// Guestbook: "souvenirs du futur" left by visitors (web form or MCP).
import { z } from 'zod'
import { pipeline, redis, RETENTION_SECONDS } from './redis'

export const MemoryInput = z
  .object({
    text: z.string().trim().min(3, 'Au moins 3 caractères.').max(280, '280 caractères au maximum.'),
    author: z
      .string()
      .trim()
      .max(40, 'Pseudonyme : 40 caractères au maximum.')
      .optional()
      .transform((a) => a || undefined),
  })
  .strict()
export type MemoryInput = z.infer<typeof MemoryInput>

export type Memory = { id: string; text: string; author: string | null; source: 'web' | 'mcp'; created_at: string }

// Small FR/EN list, matched on whole words after removing accents and leetspeak digits.
const BLOCKED = [
  'connard', 'connasse', 'salope', 'encule', 'enculer', 'pute', 'putain', 'batard', 'merde', 'nique', 'niquer',
  'pd', 'tapette', 'negre', 'bougnoule', 'youpin', 'nazi', 'fuck', 'fucking', 'shit', 'bitch', 'cunt', 'asshole',
  'nigger', 'nigga', 'faggot', 'retard', 'whore', 'slut', 'porn', 'porno', 'viagra', 'casino',
]

function normalise(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/0/g, 'o')
    .replace(/1/g, 'i')
    .replace(/3/g, 'e')
    .replace(/4/g, 'a')
    .replace(/5/g, 's')
    .replace(/@/g, 'a')
}

/** True when the text contains a blocked word or a link (no spam links in the guestbook). */
export function isBlocked(text: string): boolean {
  if (/https?:\/\/|www\./i.test(text)) return true
  const words = normalise(text).split(/[^a-z]+/)
  return words.some((w) => BLOCKED.includes(w))
}

/** Validates and filters a memory. Returns French error messages for the form. */
export function checkMemory(raw: unknown): { ok: true; value: MemoryInput } | { ok: false; error: string } {
  const parsed = MemoryInput.safeParse(raw)
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? 'Souvenir invalide.' }
  if (isBlocked(parsed.data.text) || (parsed.data.author && isBlocked(parsed.data.author))) {
    return { ok: false, error: 'Ce souvenir contient un mot ou un lien que le musée ne peut pas afficher.' }
  }
  return { ok: true, value: parsed.data }
}

// Storage in Redis:
// - `mnemo:memory:<id>`: the memory as JSON, with a `hidden` flag (set it to true in the database console to
//   take a memory down). Each key expires after RETENTION_SECONDS.
// - `mnemo:memories`: a sorted set of ids, scored by the time they were left, newest last.
const INDEX = 'mnemo:memories'
const key = (id: string) => `mnemo:memory:${id}`
type Stored = Memory & { hidden?: boolean }

function parse(raw: unknown): Stored | null {
  if (typeof raw !== 'string') return null
  try {
    const m = JSON.parse(raw) as Partial<Stored>
    if (typeof m.id !== 'string' || typeof m.text !== 'string' || typeof m.created_at !== 'string') return null
    return {
      id: m.id,
      text: m.text,
      author: typeof m.author === 'string' ? m.author : null,
      source: m.source === 'mcp' ? 'mcp' : 'web',
      created_at: m.created_at,
      hidden: m.hidden === true,
    }
  } catch {
    return null
  }
}

/** The latest visible memories, newest first. */
export async function listMemories(limit = 50): Promise<Memory[]> {
  const n = Math.min(Math.max(1, Math.floor(limit)), 50)
  // Read a few more ids than needed, so hidden or expired memories don't leave the list short.
  const ids = await redis<string[]>(['ZRANGE', INDEX, 0, n + 20, 'REV'])
  if (!ids.length) return []
  const raws = await redis<unknown[]>(['MGET', ...ids.map(key)])
  const gone = ids.filter((_, i) => raws[i] === null)
  if (gone.length) await redis(['ZREM', INDEX, ...gone]).catch(() => {})
  return raws
    .map(parse)
    .filter((m): m is Stored => m !== null && !m.hidden)
    .slice(0, n)
    .map((m) => ({ id: m.id, text: m.text, author: m.author, source: m.source, created_at: m.created_at }))
}

export async function addMemory(input: MemoryInput, source: 'web' | 'mcp' = 'web'): Promise<Memory> {
  const now = Date.now()
  const memory: Memory = {
    id: crypto.randomUUID(),
    text: input.text,
    author: input.author ?? null,
    source,
    created_at: new Date(now).toISOString(),
  }
  await pipeline([
    ['SET', key(memory.id), JSON.stringify({ ...memory, hidden: false }), 'EX', RETENTION_SECONDS],
    ['ZADD', INDEX, now, memory.id],
    // Ids older than the retention period point to expired memories: drop them from the index.
    ['ZREMRANGEBYSCORE', INDEX, '-inf', now - RETENTION_SECONDS * 1000],
    ['EXPIRE', INDEX, RETENTION_SECONDS],
  ])
  return memory
}
