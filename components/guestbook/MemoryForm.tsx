'use client'

import { useActionState } from 'react'
import { postMemory, type PostState } from '@/app/souvenirs/actions'

/** "Déposez un souvenir du futur". A server action handles it, so it works with JavaScript off. */
export function MemoryForm() {
  const [state, action, pending] = useActionState<PostState, FormData>(postMemory, { status: 'idle' })
  return (
    <form action={action} className="grid gap-4 rounded-lg border border-line bg-panel p-4 sm:p-6">
      <div className="grid gap-2">
        <label htmlFor="souvenir-texte" className="text-lg font-bold">
          Votre souvenir du futur
        </label>
        <p id="souvenir-aide" className="text-sm text-muted">
          Imaginez une réussite de l&apos;humanité d&apos;ici 2046, ou ce que vous aimeriez construire. Entre 3 et 280
          caractères, sans lien. Ne donnez pas d&apos;informations personnelles.
        </p>
        <textarea
          id="souvenir-texte"
          name="text"
          required
          minLength={3}
          maxLength={280}
          rows={3}
          defaultValue={state.status === 'error' ? state.text : ''}
          key={state.status === 'ok' ? 'vide' : 'saisie'}
          aria-describedby="souvenir-aide"
          className="w-full rounded-lg border-2 border-line bg-bg p-3 text-ink"
        />
      </div>
      <div className="grid gap-2 sm:max-w-sm">
        <label htmlFor="souvenir-auteur" className="font-bold">
          Pseudonyme (facultatif)
        </label>
        <input
          id="souvenir-auteur"
          name="author"
          maxLength={40}
          autoComplete="nickname"
          defaultValue={state.status === 'error' ? state.author : ''}
          className="min-h-11 rounded-lg border-2 border-line bg-bg px-3 text-ink"
        />
      </div>
      <p>
        <button
          type="submit"
          disabled={pending}
          className="inline-flex min-h-11 items-center rounded-full bg-night px-5 font-bold text-white disabled:opacity-70"
        >
          {pending ? 'Envoi…' : 'Déposer mon souvenir'}
        </button>
      </p>
      <p role="status" className={state.message ? 'font-bold' : 'sr-only'}>
        {state.message}
      </p>
    </form>
  )
}
