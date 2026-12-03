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

/** What the model must return (checked before use). */
export const ModelAnswer = z.object({
  answer: z.string().min(1),
  exhibitSlugs: z.array(z.string()).default([]),
  outOfScope: z.boolean().default(false),
})
export type ModelAnswer = z.infer<typeof ModelAnswer>

export type CopilotExhibit = { slug: string; title: string; room: string }
export type CopilotResponse = {
  mode: 'ia' | 'sans-ia'
  answer: string
  exhibits: CopilotExhibit[]
  outOfScope?: boolean
}

export const MAX_ANSWER = 1200
