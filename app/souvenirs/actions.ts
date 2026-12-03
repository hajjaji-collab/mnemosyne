'use server'

import { headers } from 'next/headers'
import { updateTag } from 'next/cache'
import { flags } from '@/lib/flags'
import { addMemory, checkMemory } from '@/lib/db/memories'
import { DbUnavailable } from '@/lib/db/supabase'
import { clientKey, rateLimit } from '@/lib/ratelimit'

export type PostState = { status: 'idle' | 'ok' | 'error'; message?: string; text?: string; author?: string }

export async function postMemory(_prev: PostState, form: FormData): Promise<PostState> {
  const text = String(form.get('text') ?? '')
  const author = String(form.get('author') ?? '')
  if (!flags.guestbook) return { status: 'error', message: 'Le livre d’or est fermé.', text, author }
  if (!rateLimit(`memories:${clientKey(await headers())}`, 5).ok) {
    return { status: 'error', message: 'Un souvenir à la fois ! Réessayez dans une minute.', text, author }
  }
  const checked = checkMemory({ text, ...(author.trim() ? { author } : {}) })
  if (!checked.ok) return { status: 'error', message: checked.error, text, author }
  try {
    await addMemory(checked.value, 'web')
  } catch (error) {
    if (!(error instanceof DbUnavailable)) throw error
    return {
      status: 'error',
      message: 'Le livre d’or est hors d’atteinte en ce moment. Votre souvenir n’a pas été enregistré : réessayez plus tard.',
      text,
      author,
    }
  }
  updateTag('memories')
  return { status: 'ok', message: 'Merci ! Votre souvenir du futur est dans le livre d’or.' }
}
