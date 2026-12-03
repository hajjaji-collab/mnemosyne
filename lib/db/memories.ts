// Guestbook: "souvenirs du futur" left by visitors (web form or MCP).
import { z } from 'zod'
import { rest } from './supabase'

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

export async function listMemories(limit = 50): Promise<Memory[]> {
  const n = Math.min(Math.max(1, Math.floor(limit)), 50)
  return rest<Memory[]>(`memories?select=id,text,author,source,created_at&hidden=eq.false&order=created_at.desc&limit=${n}`)
}

export async function addMemory(input: MemoryInput, source: 'web' | 'mcp' = 'web'): Promise<Memory> {
  const rows = await rest<Memory[]>('memories?select=id,text,author,source,created_at', {
    method: 'POST',
    body: { text: input.text, author: input.author ?? null, source },
    prefer: 'return=representation',
  })
  return rows[0]
}
