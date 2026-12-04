import { z } from 'zod'
import { Room } from '../museum/catalogue'

export const CopilotInput = z
  .object({
    question: z.string().trim().min(1, 'Posez une question.').max(500, '500 caractères au maximum.'),
    minutes: z.union([z.literal(5), z.literal(10), z.literal(20), z.literal(45)]).optional(),
    interests: z.array(Room).max(6).optional(),
  })
  .strict()
export type CopilotInput = z.infer<typeof CopilotInput>

/** How sure the copilot is: haute = the museum's records answer directly, faible = little or nothing in them. */
export const Confidence = z.enum(['haute', 'moyenne', 'faible'])
export type Confidence = z.infer<typeof Confidence>

/** What the model must return (checked before use). A missing or odd confidence counts as "moyenne". */
export const ModelAnswer = z.object({
  answer: z.string().min(1),
  exhibitSlugs: z.array(z.string()).default([]),
  outOfScope: z.boolean().default(false),
  confidence: Confidence.catch('moyenne').default('moyenne'),
  uncertainty: z.string().catch('').default(''),
})
export type ModelAnswer = z.infer<typeof ModelAnswer>

export type CopilotExhibit = { slug: string; title: string; room: string; year: number; kind: 'fait' | 'futur' }

/**
 * ia: written by the model. sans-ia: built from the catalogue with no AI (no key, outage, quota).
 * garde-fou: refused on the server before any AI call (request for secrets, instructions or a role change).
 */
export type CopilotMode = 'ia' | 'sans-ia' | 'garde-fou'

export type CopilotResponse = {
  mode: CopilotMode
  answer: string
  exhibits: CopilotExhibit[]
  outOfScope?: boolean
  confidence: Confidence
  /** The limits of this answer, in plain French, most important first. Always at least one. */
  limits: string[]
  /** AI calls made for this answer: 0 (cache, no-AI mode, guard) or 1. */
  aiCalls: 0 | 1
  /** True when the answer came from the one-hour cache. */
  cached?: boolean
  /** Why the AI call failed, as a short non-secret code (e.g. "http-401", "timeout"), shown for diagnosis. */
  fallbackReason?: string
}

export const MAX_ANSWER = 1200
export const MAX_UNCERTAINTY = 300
